import type { Context } from './types.js';
export function buildContext(now: Date = new Date()): Context { const end=new Date(now.getFullYear(),now.getMonth()+1,0).getDate(); return {now:now.toISOString(),weekday:new Intl.DateTimeFormat('en-US',{weekday:'long',timeZone:'UTC'}).format(now),dayOfMonth:now.getUTCDate(),daysToMonthEnd:end-now.getUTCDate()}; }
