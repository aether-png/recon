import { appendFile, readFile } from 'node:fs/promises'; import type { Decision } from './types.js';
export async function appendDecision(path:string,d:Decision){await appendFile(path,JSON.stringify(d)+'\n');}
export async function readDecisions(path:string):Promise<Decision[]>{try{return (await readFile(path,'utf8')).split(/\r?\n/).filter(Boolean).map(x=>JSON.parse(x)).reverse()}catch{return []}}
