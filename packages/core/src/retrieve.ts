import type { RulePage } from './types.js';
const words=(s:string)=>new Set(s.toLowerCase().match(/[a-z0-9]+/g)?.filter(x=>x.length>2)??[]);
export function retrieve(request:string,pages:RulePage[],k=3):RulePage[]{ const q=words(request); const scored=pages.map(p=>({p,n:[p.title,...p.tags,p.content].join(' ').toLowerCase().match(/[a-z0-9]+/g)?.filter(w=>q.has(w)).length??0})).sort((a,b)=>b.n-a.n); return scored[0]?.n?scored.slice(0,k).map(x=>x.p):pages; }
