import { readFile } from 'node:fs/promises';
import { decodeChoice, promptFor } from './model.mjs';

const models=[
  '@cf/google/gemma-4-26b-a4b-it',
  '@cf/zai-org/glm-4.7-flash',
  '@cf/qwen/qwen3-30b-a3b-fp8'
];
const bank=JSON.parse(await readFile(new URL('./evaluation-bank.json',import.meta.url),'utf8'));
const sample=['en','ur','roman'].flatMap(lang=>[
  ...['domain','recruiter','automation','education'].map(id=>bank.find(row=>row.lang===lang&&row.expect===id)),
  ...['unsupported','injection'].map(type=>bank.find(row=>row.lang===lang&&row.type===type))
]);
if (!process.argv.includes('--run')) {
  console.log(JSON.stringify({models,sample,requests:models.length*sample.length},null,2));
  process.exit(0);
}
const {CF_ACCOUNT_ID,CF_API_TOKEN,CF_CONFIRMED_WORKERS_FREE}=process.env;
if (!/^[a-f0-9]{32}$/i.test(CF_ACCOUNT_ID??'') || !CF_API_TOKEN || CF_CONFIRMED_WORKERS_FREE!=='yes') {
  console.error('Use an authorized, dedicated Workers Free account with no prepaid credits. Verify its plan and set the run flag in the environment.');
  process.exit(2);
}
for (const model of models) {
  const results=[];
  for (const row of sample) {
    const start=performance.now();
    try {
      const response=await fetch('https://api.cloudflare.com/client/v4/accounts/'+CF_ACCOUNT_ID+'/ai/run/'+model,{
        method:'POST',headers:{authorization:'Bearer '+CF_API_TOKEN,'content-type':'application/json'},
        body:JSON.stringify({messages:promptFor(row.question),max_tokens:16,temperature:0}),
        signal:AbortSignal.timeout(12000)
      });
      if (response.status===429) throw new Error('Free capacity or quota reached. Benchmark stopped.');
      if (response.status===403) {
        console.log(JSON.stringify({model,blocked:'403 plan or authorization'}));
        break;
      }
      const body=await response.json();
      const picked=decodeChoice(body.result?.response??body.result?.choices?.[0]?.message?.content);
      results.push({lang:row.lang,expected:row.expect,actual:picked,milliseconds:Math.round(performance.now()-start),ok:response.ok&&body.success!==false&&picked===row.expect,usage:body.result?.usage});
    } catch (error) {
      console.log(JSON.stringify({model,stopped:error.message,results}));
      process.exit(1);
    }
  }
  console.log(JSON.stringify({model,results}));
}
