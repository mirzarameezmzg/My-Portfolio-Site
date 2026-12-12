import { DurableObject } from 'cloudflare:workers';
import { route } from './knowledge.mjs';

import {ids,languages,prompt,retrieve,validate} from './generation.mjs';
import {safe} from './privacy.mjs';

export const DEFAULT_MODEL = '@cf/google/gemma-4-26b-a4b-it';
const DAILY_LIMIT = 20;
const MINUTE_LIMIT = 3;
const MAX_QUESTION = 220;
const MAX_BODY = 3072;
const encoder = new TextEncoder();

function json(body, status = 200, origin) {
  const headers = {'content-type':'application/json; charset=utf-8','cache-control':'no-store','vary':'Origin','x-content-type-options':'nosniff'};
  if (origin) headers['access-control-allow-origin'] = origin;
  return new Response(JSON.stringify(body), {status, headers});
}

// QA_CREDENTIAL contains a 256-bit hex token and its UTC expiration.
async function qaVerified(request, env) {
  if (env.ACCESS_MODE !== 'qa' || new URL(request.url).protocol !== 'https:') return false;
  const config = /^(\d{13}):([a-f0-9]{64})$/.exec(env.QA_CREDENTIAL ?? '');
  const candidate = /^Bearer ([a-f0-9]{64})$/.exec(request.headers.get('Authorization') ?? '');
  if (!config || !candidate) return false;
  const remaining = Number(config[1]) - Date.now();
  if (remaining <= 0 || remaining > 4 * 60 * 60 * 1000) return false;

  // Web Crypto verifies the MAC without a JavaScript string comparison.
  const stored = encoder.encode(config[2]);
  const key = await crypto.subtle.importKey('raw', stored, {name:'HMAC',hash:'SHA-256'}, false, ['sign','verify']);
  const expected = await crypto.subtle.sign('HMAC', key, stored);
  return await crypto.subtle.verify('HMAC', key, expected, encoder.encode(candidate[1]));
}

const siteverifyErrors = new Set(['missing-input-secret','invalid-input-secret','missing-input-response',
  'invalid-input-response','bad-request','timeout-or-duplicate','internal-error']);

async function turnstileVerified(token, env) {
  const diagnostic = env.AI_ENABLED === 'false' && env.FREE_PLAN_CONFIRMED === 'false';
  function outcome(category, status, codes) {
    if (diagnostic) console.info(JSON.stringify({event:'staging-siteverify',category,status,codes}));
    return category === 'accepted';
  }
  if (!token || token.length > 2048) return outcome('missing-or-invalid-length');
  if (!env.TURNSTILE_SECRET || !env.TURNSTILE_HOSTNAME) return outcome('missing-config');
  const signal = AbortSignal.timeout(4000);
  let response;
  try {
    response = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST', redirect: 'error', signal,
      headers: {'Content-Type':'application/json'},
      body: JSON.stringify({secret:env.TURNSTILE_SECRET,response:token,idempotency_key:crypto.randomUUID()})
    });
  } catch (error) {
    const message = typeof error?.message === 'string' ? error.message : '';
    if (signal.aborted) return outcome('timeout');
    if (/dns|ENOTFOUND|EAI_AGAIN/i.test(message)) return outcome('dns');
    if (/tls|ssl|certificate/i.test(message)) return outcome('tls');
    if (/connect|network|socket/i.test(message)) return outcome('connection');
    return outcome('fetch-exception');
  }
  if (!response.ok) return outcome('upstream-http',response.status);
  let result;
  try { result = await response.json(); }
  catch { return outcome(signal.aborted ? 'timeout' : 'invalid-json',response.status); }
  if (!result || typeof result.success !== 'boolean') return outcome('invalid-json-shape',response.status);
  if (!result.success) {
    const codes = Array.isArray(result['error-codes']) ? result['error-codes'].filter(code => siteverifyErrors.has(code)) : [];
    return outcome('provider-rejected',response.status,codes);
  }
  if (result.hostname !== env.TURNSTILE_HOSTNAME) return outcome('hostname-mismatch',response.status);
  if (result.action !== 'rahnuma_ask') return outcome('action-mismatch',response.status);
  const age = Date.now() - Date.parse(result.challenge_ts);
  if (!(age >= 0 && age <= 300000)) return outcome('invalid-or-expired-timestamp',response.status);
  return outcome('accepted',response.status);
}

async function readQuestion(request) {
  if (!/^application\/json(?:\s*;|$)/i.test(request.headers.get('content-type') || '')) return null;
  const reader = request.body?.getReader();
  if (!reader) return null;
  const decoder = new TextDecoder('utf-8', {fatal:true});
  let size = 0;
  let dataText = '';
  try {
    while (true) {
      const {done,value}=await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > MAX_BODY) { await reader.cancel(); return null; }
      dataText += decoder.decode(value,{stream:true});
    }
    const data=JSON.parse(dataText+decoder.decode());
    if(!data||Object.keys(data).length!==4||typeof data.question!=='string'||!languages.has(data.language)||
       !Array.isArray(data.history)||data.history.length>2||!data.history.every(safe)||
       !Array.isArray(data.prior)||data.prior.length>3||!data.prior.every(id=>ids.has(id)))return null;
    const question=data.question.normalize('NFKC').trim();
    return question&&question.length<=MAX_QUESTION?{question,language:data.language,history:data.history,prior:data.prior}:null;
  } catch { return null; }
}

export default {
  async fetch(request, env) {
    const origin=request.headers.get('origin');
    if (!origin || !env.SITE_ORIGINS?.split(',').map(value=>value.trim()).includes(origin)) return json({error:'forbidden'},403);
    if (new URL(request.url).pathname !== '/ask') return json({error:'not_found'},404,origin);
    if (request.method==='OPTIONS') return new Response(null,{status:204,headers:{
      'access-control-allow-origin':origin,'access-control-allow-methods':'POST','access-control-allow-headers':'content-type, authorization, x-rahnuma-challenge','vary':'Origin'
    }});
    if (request.method!=='POST') return json({error:'method'},405,origin);
    const publicMode = env.ACCESS_MODE === 'public';
    const challenge = publicMode ? request.headers.get('X-Rahnuma-Challenge') : null;
    if (!(publicMode ? await turnstileVerified(challenge, env) : await qaVerified(request, env))) {
      return json({error:'unauthorized'},403,origin);
    }
    const input=await readQuestion(request);
    if(!input)return json({error:'invalid_question'},400,origin);
    const fallback=()=>json({mode:'fallback',id:route(input.question,input.prior[0])},200,origin);
    if(env.AI_ENABLED!=='true'||env.FREE_PLAN_CONFIRMED!=='true'||!env.AI||!env.GATE||!env.RATE_KEY||!safe(input.question))return fallback();
    const evidence=retrieve(input);
    if(!evidence.length)return fallback();
    const messages=prompt(input,evidence);
    if(encoder.encode(JSON.stringify(messages)).length>6200)return fallback();
    const ip=request.headers.get('CF-Connecting-IP');
    if (!ip) return json({error:'unavailable'},503,origin);
    const day=new Date().toISOString().slice(0,10);
    const secret=await crypto.subtle.importKey('raw',encoder.encode(env.RATE_KEY),{name:'HMAC',hash:'SHA-256'},false,['sign']);
    const signature=await crypto.subtle.sign('HMAC',secret,encoder.encode(day+':'+(publicMode ? ip : 'qa-owner')));
    const key=Array.from(new Uint8Array(signature),x=>x.toString(16).padStart(2,'0')).join('');
    try {
      const gate=env.GATE.get(env.GATE.idFromName('global-v1'));
      const digest = challenge && await crypto.subtle.digest('SHA-256', encoder.encode(challenge));
      const challengeHash = digest && Array.from(new Uint8Array(digest), x => x.toString(16).padStart(2, '0')).join('');
      const permitted=await gate.fetch('https://quota.internal/reserve',{method:'POST',body:JSON.stringify({key,challengeHash})});
      if (!permitted.ok) return json({error:'limited'},permitted.status===429?429:503,origin);
      const result=await env.AI.run(DEFAULT_MODEL,{messages,max_tokens:240,temperature:0.2});
      const answer=validate(result?.response??result?.choices?.[0]?.message?.content,evidence,input.language);
      return answer?json(answer,200,origin):fallback();
    } catch {
      return json({error:'unavailable'},503,origin);
    }
  }
};

export class QuotaGate extends DurableObject {
  async fetch(request) {
    const {key,challengeHash}=await request.json();
    const day=new Date().toISOString().slice(0,10);
    const minute=Math.floor(Date.now()/60000);
    const allowed=await this.ctx.storage.transaction(async tx=>{
      const dayCount=await tx.get('daily');
      const previousDay = dayCount?.day === day ? null : dayCount;
      if (challengeHash && (dayCount?.challenges?.includes(challengeHash) || dayCount?.previousChallenges?.includes(challengeHash))) return false;
      const current=dayCount?.day===day ? dayCount.count : 0;
      if (current>=DAILY_LIMIT) return false;
      // The daily cap bounds this map to at most twenty entries.
      const bucket=await tx.get('minute');
      const byClient=bucket?.minute===minute ? bucket.byClient : {};
      const count=byClient[key] || 0;
      if(count>=MINUTE_LIMIT) return false;
      byClient[key]=count+1;
      await tx.put('daily',{day,count:current+1,
        challenges:[...(dayCount?.day === day ? dayCount.challenges ?? [] : []), ...(challengeHash ? [challengeHash] : [])],
        previousChallenges:previousDay ? previousDay.challenges ?? [] : dayCount?.previousChallenges ?? []
      });
      await tx.put('minute',{minute,byClient});
      return true;
    });
    return new Response(null,{status:allowed?204:429});
  }
}
