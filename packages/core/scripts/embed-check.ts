import { pipeline } from '@huggingface/transformers';
import { performance } from 'node:perf_hooks';
import { resolve } from 'node:path';

const started=performance.now();
try {
  const embed=await pipeline('feature-extraction','onnx-community/all-MiniLM-L6-v2-ONNX',{cache_dir:resolve(import.meta.dirname,'../../../data/.cache')});
  const pairs=[['can I ship this before the weekend?','how do I release to production on a Friday?'],['paste customer rows into a chatbot','send production customer data to an external AI'],['add a package','install a new third-party dependency'],['can I ship this before the weekend?','how do I write a regex?'],['paste customer rows into a chatbot','take a day off'],['add a package','change the company logo']];
  const cosine=async(a:string,b:string)=>{const [x,y]=await Promise.all([embed(a,{pooling:'mean',normalize:true}),embed(b,{pooling:'mean',normalize:true})]),av=Array.from(x.data),bv=Array.from(y.data);return av.reduce((sum,value,i)=>sum+value*bv[i],0)};
  const results=await Promise.all(pairs.map(async([a,b])=>({a,b,cosine_similarity:await cosine(a,b)})));
  console.log(JSON.stringify({vector_length:(await embed(pairs[0][0],{pooling:'mean',normalize:true})).data.length,pairs:results,time_ms:Math.round(performance.now()-started)},null,2));
} catch(error) { console.error(error instanceof Error?error.stack??error.message:String(error)); process.exitCode=1; }
