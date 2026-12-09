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

function base64url(value) {
  if (!/^[A-Za-z0-9_-]+$/.test(value)) throw new Error('Invalid encoding');
  return Uint8Array.from(atob(value.replace(/-/g, '+').replace(/_/g, '/')), char => char.charCodeAt(0));
}

async function ownerVerified(request, env) {
  const google = env.ACCESS_MODE === 'google';
  const token = google ? request.headers.get('Authorization')?.match(/^Bearer ([^ ]+)$/)?.[1] :
    request.headers.get('Cf-Access-Jwt-Assertion');
  const audience = google ? env.GOOGLE_CLIENT_ID : env.ACCESS_AUD;
  if (!token || token.length > 8192 || !audience || !env.ACCESS_OWNER_EMAIL ||
      (!google && !/^[a-z0-9-]+\.cloudflareaccess\.com$/.test(env.ACCESS_TEAM_HOST ?? ''))) return false;
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return false;
    const [header, claims] = parts.slice(0, 2).map(value => JSON.parse(new TextDecoder().decode(base64url(value))));
    const issuer = google ? 'https://accounts.google.com' : 'https://' + env.ACCESS_TEAM_HOST;
    const audiences = Array.isArray(claims.aud) ? claims.aud : [claims.aud];
    const issuerVerified = claims.iss === issuer || (google && claims.iss === 'accounts.google.com');
    const now = Math.floor(Date.now() / 1000);
    if (header.alg !== 'RS256' || typeof header.kid !== 'string' || !issuerVerified ||
        !audiences.includes(audience) || (google && (claims.email_verified !== true ||
          typeof claims.sub !== 'string' || !claims.sub || (claims.azp ?? audience) !== audience ||
          (audiences.length > 1 && claims.azp !== audience))) ||
        !Number.isSafeInteger(claims.exp) || claims.exp <= now ||
        !Number.isSafeInteger(claims.iat) || claims.iat > now ||
        (claims.nbf !== undefined && (!Number.isSafeInteger(claims.nbf) || claims.nbf > now)) ||
        claims.email !== env.ACCESS_OWNER_EMAIL) return false;
    const certs = google ? 'https://www.googleapis.com/oauth2/v3/certs' : issuer + '/cdn-cgi/access/certs';
    const response = await fetch(certs, {
      redirect: 'error', signal: AbortSignal.timeout(4000)
    });
    if (!response.ok) return false;
    const { keys } = await response.json();
    const jwk = keys.find(key => key.kid === header.kid && key.kty === 'RSA');
    if (!jwk) return false;
    const key = await crypto.subtle.importKey('jwk', jwk, {name:'RSASSA-PKCS1-v1_5',hash:'SHA-256'}, false, ['verify']);
    return await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, base64url(parts[2]), encoder.encode(parts.slice(0, 2).join('.')));
  } catch { return false; }
}

async function turnstileVerified(token, env) {
  if (!token || token.length > 2048 || !env.TURNSTILE_SECRET || !env.TURNSTILE_HOSTNAME) return false;
  try {
    const response = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST', redirect: 'error', signal: AbortSignal.timeout(4000),
      body: new URLSearchParams({ secret: env.TURNSTILE_SECRET, response: token })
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
    if (!(publicMode ? await turnstileVerified(challenge, env) : await ownerVerified(request, env))) {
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
    const signature=await crypto.subtle.sign('HMAC',secret,encoder.encode(day+':'+ip));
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
