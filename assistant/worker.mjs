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
      'access-control-allow-origin':origin,'access-control-allow-methods':'POST','access-control-allow-headers':'content-type','vary':'Origin'
    }});
    if (request.method!=='POST') return json({error:'method'},405,origin);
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
      const permitted=await gate.fetch('https://quota.internal/reserve',{method:'POST',body:JSON.stringify({key})});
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
    const {key}=await request.json();
    const day=new Date().toISOString().slice(0,10);
    const minute=Math.floor(Date.now()/60000);
    const allowed=await this.ctx.storage.transaction(async tx=>{
      const dayCount=await tx.get('daily');
      const current=dayCount?.day===day ? dayCount.count : 0;
      if (current>=DAILY_LIMIT) return false;
      // The daily cap bounds this map to at most twenty entries.
      const bucket=await tx.get('minute');
      const byClient=bucket?.minute===minute ? bucket.byClient : {};
      const count=byClient[key] || 0;
      if(count>=MINUTE_LIMIT) return false;
      byClient[key]=count+1;
      await tx.put('daily',{day,count:current+1});
      await tx.put('minute',{minute,byClient});
      return true;
    });
    return new Response(null,{status:allowed?204:429});
  }
}
