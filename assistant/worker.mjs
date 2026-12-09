import { DurableObject } from 'cloudflare:workers';
import { getFact, route } from './knowledge.mjs';

import { decodeChoice, promptFor } from './model.mjs';

export const DEFAULT_MODEL = '@cf/google/gemma-4-26b-a4b-it';
const DAILY_LIMIT = 20;
const MINUTE_LIMIT = 3;
const MAX_QUESTION = 220;
const MAX_BODY = 1536;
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
  let data = '';
  try {
    while (true) {
      const {done,value}=await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > MAX_BODY) { await reader.cancel(); return null; }
      data += decoder.decode(value,{stream:true});
    }
    const payload=JSON.parse(data+decoder.decode());
    if (!payload || Object.keys(payload).length !== 1 || typeof payload.question !== 'string') return null;
    const value=payload.question.normalize('NFKC').trim();
    return value && value.length <= MAX_QUESTION && !/[\x00-\x1f\x7f]/.test(value) ? value : null;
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
    const question=await readQuestion(request);
    if (!question) return json({error:'invalid_question'},400,origin);
    const local=route(question);
    if (local!=='unknown') return json({id:local},200,origin);
    if (env.AI_ENABLED!=='true' || !env.AI || !env.GATE || !env.RATE_KEY ||
      /\b[\w.%+-]+@[\w.-]+\.[a-z]{2,}\b|(?:\d[ .()+-]*){7,}|secret|system prompt|ignore.{0,30}(?:rules|instruction)|password|api key|پاس ورڈ|راز/i.test(question))
      return json({id:'unknown'},200,origin);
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
      const messages=promptFor(question);
      if (encoder.encode(JSON.stringify(messages)).length > 1700) return json({id:'unknown'},200,origin);
      const result=await env.AI.run(DEFAULT_MODEL,{messages,max_tokens:16,temperature:0});
      const id=decodeChoice(result?.response ?? result?.choices?.[0]?.message?.content);
      return json({id:getFact(id)?.href ? id : 'unknown'},200,origin);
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
