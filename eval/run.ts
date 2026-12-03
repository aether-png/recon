import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { checkPlan, loadRules, MockJudge, GeminiJudge, GroqJudge } from '@recon/core';

const root=resolve(import.meta.dirname,'..');
try { for(const line of (await readFile(resolve(root,'.env'),'utf8')).split(/\r?\n/)){const [key,...value]=line.split('=');if(key&&!key.startsWith('#')&&!process.env[key])process.env[key]=value.join('=')} } catch {}
const cases=JSON.parse(await readFile(resolve(root,'eval/cases.json'),'utf8'));
const rules=await loadRules(resolve(root,'data/northwind'));
const judge=process.argv.includes('--mock')?new MockJudge():process.env.LLM_PROVIDER==='groq'?new GroqJudge():new GeminiJudge();
const cachePath=resolve(root,'eval/cache.json');
let cache:Record<string,any>={}; try { cache=JSON.parse(await readFile(cachePath,'utf8')); } catch {}
const isFallback=(row:any)=>row?.got?.verdict?.verdict==='unknown'||Boolean(row?.got?.verdict?.fallback_reason)||/policy judgment was unavailable/i.test(row?.got?.verdict?.reasoning||'');
for(const [key,row] of Object.entries(cache)) if(isFallback(row)) delete cache[key];

const out:any[]=[]; let quotaStopped=false;
for(const c of cases){
  const key=`${judge.provider}:${judge.model}:${c.id}`;
  if(quotaStopped){out.push({id:c.id,expected:c,status:'not_evaluated',reason:'provider quota exhausted'});continue}
  let row=cache[key];
  if(row&&!row.status){row={...row,status:'evaluated'};cache[key]=row}
  if(!row){
    const r=await checkPlan({request:c.request,now:new Date(c.now),rules,judge,logPath:resolve(root,'data/eval-log.jsonl')});
    const fallback=r.decision.verdict.fallback_reason;
    if(fallback){
      const reason=fallback.slice(0,240);
      row={id:c.id,expected:c,status:'not_evaluated',reason};
      if(/\b429\b|quota/i.test(fallback)) quotaStopped=true;
    } else { row={id:c.id,expected:c,got:r.decision,status:'evaluated'};cache[key]=row;await new Promise(x=>setTimeout(x,300)) }
  }
  out.push(row);
}
await writeFile(cachePath,JSON.stringify(cache,null,2));
await writeFile(resolve(root,'eval/results.json'),JSON.stringify(out,null,2));
const evaluated=out.filter(x=>x.status==='evaluated');
const accuracy=(field:'expected_verdict'|'expected_action',got:string)=>evaluated.length?evaluated.filter(x=>x.expected[field]===(got==='verdict'?x.got.verdict.verdict:x.got.action)).length/evaluated.length:0;
console.log({evaluated:evaluated.length,not_evaluated:out.filter(x=>x.status==='not_evaluated').length,verdict_accuracy:accuracy('expected_verdict','verdict'),action_accuracy:accuracy('expected_action','action'),failures:evaluated.filter(x=>x.expected.expected_action!==x.got.action).map(x=>x.id)});
