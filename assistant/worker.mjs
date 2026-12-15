import { DurableObject } from 'cloudflare:workers';
import { route } from './knowledge.mjs';

import {ids,languages,prompt,retrieve,validate} from './generation.mjs';
import {safe} from './privacy.mjs';

export const DEFAULT_MODEL = '@cf/zai-org/glm-4.7-flash';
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

async function turnstileVerified(token, env) {
  if (!token || token.length > 2048 || !env.TURNSTILE_SECRET || !env.TURNSTILE_HOSTNAME) return false;
  try {
    const response = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST', redirect: 'manual', signal: AbortSignal.timeout(4000),
      headers: {'Content-Type':'application/json'},
      body: JSON.stringify({secret:env.TURNSTILE_SECRET,response:token,idempotency_key:crypto.randomUUID()})
    });
    if (!response.ok) return false;
    const result = await response.json();
    const age = Date.now() - Date.parse(result.challenge_ts);
    return result.success === true && result.hostname === env.TURNSTILE_HOSTNAME &&
      result.action === 'rahnuma_ask' && age >= 0 && age <= 300000;
  } catch { return false; }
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
    const requestId = crypto.randomUUID();
    const started = Date.now();
    let inferenceMs = null;
    let provider = 'not_called';
    let validation = 'not_run';
    const finish = (body, status, outcome) => {
      console.info(JSON.stringify({event:'rahnuma_staging_request',requestId,outcome,status,
        provider,inferenceMs,validation,durationMs:Date.now()-started}));
      return json(body,status,origin);
    };
    const input=await readQuestion(request);
    if(!input)return finish({error:'invalid_question'},400,'invalid_question');
    const fallback=reason=>finish({mode:'fallback',id:route(input.question,input.prior[0])},200,reason);
    if(env.AI_ENABLED!=='true'||env.FREE_PLAN_CONFIRMED!=='true'||!env.AI||!env.GATE||!env.RATE_KEY)return fallback('inference_configuration');
    if(!safe(input.question))return fallback('input_excluded');
    const evidence=retrieve(input);
    if(!evidence.length)return fallback('no_evidence');
    const messages=prompt(input,evidence);
    if(encoder.encode(JSON.stringify(messages)).length>6200)return fallback('prompt_budget');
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
      if (!permitted.ok) return finish({error:'limited'},permitted.status===429?429:503,'quota_denied');
      provider = 'pending';
      const inferenceStarted = Date.now();
      let result;
      try {
        result = await env.AI.run(DEFAULT_MODEL,{
          messages,max_tokens:240,temperature:0.2,
          chat_template_kwargs:{enable_thinking:false}
        });
        provider = 'returned';
      } catch {
        provider = 'error';
      } finally {
        inferenceMs = Date.now() - inferenceStarted;
      }
      if (provider === 'error') return finish({error:'unavailable'},503,'provider_error');
      const content = result?.response ?? result?.choices?.[0]?.message?.content;
      // Treat an exact Markdown JSON fence as transport formatting only.
      // The evidence validator still checks every selected ID and renders approved facts.
      const fence = typeof content === 'string' && content.length <= 2800
        ? /^```(?:json)?[ \t]*\r?\n([\s\S]+?)\r?\n```$/i.exec(content.trim())
        : null;
      const raw = fence ? fence[1] : content;
      let parsed;
      try { parsed = JSON.parse(raw); } catch { validation = 'invalid_json'; }
      const answer = validate(raw,evidence,input.language);
      if (answer) validation = 'accepted';
      else if (raw == null) validation = 'missing_content';
      else if (typeof raw !== 'string') validation = 'non_text_content';
      else if (Array.isArray(parsed?.ids) && parsed.ids.length === 0) validation = 'abstained';
      else if (validation !== 'invalid_json') validation = 'invalid_selection';
      return answer ? finish(answer,200,'generated') : fallback('validation_rejected');
    } catch {
      return finish({error:'unavailable'},503,'quota_or_worker_error');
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
