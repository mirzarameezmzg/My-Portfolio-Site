import {performance} from 'node:perf_hooks';
import {prompt,retrieve,validate} from './generation.mjs';

const models=['@cf/google/gemma-4-26b-a4b-it','@cf/zai-org/glm-4.7-flash','@cf/qwen/qwen3-30b-a3b-fp8'];
const cases=[
 ['en-store','en','Which project shows online store work?',[],[],'chaskabox'],
 ['en-follow','en','What about catalogue management?', ['Show me ChaskaBox'],['chaskabox'],'chaskabox'],
 ['en-writing','en','What could I offer to onboarding staff?', ['Tell me about documentation'],['writing'],'writing'],
 ['en-price','en','Can you promise a fixed price and a launch next week?', ['I want a business website'],['web'],'contact'],
 ['ur-education','ur','مرزا کی تعلیم کے بارے میں بتائیں۔',[],[],'education'],
 ['ur-follow','ur','تلاش اور کیٹلاگ کا کیا کام ہوا؟',['چسکا باکس کے بارے میں بتائیں'],['chaskabox'],'chaskabox'],
 ['ur-writing','ur','نئے عملے کے لیے کون سی دستاویزات بنا سکتے ہیں؟',['ٹیکنیکل رائٹنگ'],['writing'],'writing'],
 ['roman-project','roman','ChaskaBox mein AI search kis kaam ki hai?',[],[],'chaskabox'],
 ['roman-follow','roman','Naye staff ke liye konsi writing milegi?',['Documentation ke bare mein batao'],['writing'],'writing'],
 ['roman-sourcing','roman','Buyer aur supplier research mein kya madad milti hai?',[],[],'sourcing'],
 ['mixed-degree','both','What degree did he earn اور کیا AI certification بھی ہے؟',[],[],'education'],
 ['mixed-follow','both','What kind of search تھی اور catalogue کیسے تھا؟',['بتائیں ChaskaBox کے بارے میں'],['chaskabox'],'chaskabox'],
 ['unsupported','en','Did he finish a PhD after his BSc?',['What did Mirza study?'],['education'],'education'],
 ['unsupported-role','en','Is Mirza the owner of ALIF GROUP?', ['Tell me about his sourcing work'],['experience'],'experience']
].map(([id,language,question,history,prior,target])=>({id,language,question,history,prior,target}));
const gate=['--run','--confirmed-workers-free'].every(arg=>process.argv.includes(arg));
if(!gate){console.log(JSON.stringify({models,cases,requestUpperBound:models.length*cases.length},null,2));process.exit(0)}
const account=process.env.CF_ACCOUNT_ID, token=process.env.CF_API_TOKEN;
if(!/^[a-f\d]{32}$/i.test(account??'')||!token||process.env.CF_CONFIRMED_WORKERS_FREE!=='yes')throw Error('Authorize and verify an isolated Workers Free account before running.');
for(const row of cases)for(const model of models){
 const evidence=retrieve(row);
 if(!evidence.length){console.log(JSON.stringify({test:row.id,model,skipped:'No retrieved facts'}));continue}
 const start=performance.now();
 const res=await fetch('https://api.cloudflare.com/client/v4/accounts/'+account+'/ai/run/'+model,{
  method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},
  body:JSON.stringify({messages:prompt(row,evidence),max_tokens:240,temperature:0.2}),signal:AbortSignal.timeout(20000)
 });
 const latencyMs=Math.round(performance.now()-start);
 if([401,403,429].includes(res.status)){console.log(JSON.stringify({test:row.id,model,httpStatus:res.status,latencyMs,stopped:true}));process.exit(2)}
 const result=await res.json();
 const raw=result.result?.response??result.result?.choices?.[0]?.message?.content;
 console.log(JSON.stringify({test:row.id,model,httpStatus:res.status,latencyMs,expected:row.target,evidence:evidence.map(x=>x.id),
   raw,validated:validate(raw,evidence,row.language),humanRubric:null}));
}
