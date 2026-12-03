export type Severity = 'low' | 'medium' | 'high';
export type Reversibility = 'easy' | 'hard';
export type VerdictKind = 'fits' | 'conflicts' | 'no_policy_covers' | 'unknown';
export type Action = 'allow' | 'allow_and_log_gap' | 'block_until_signoff' | 'ask' | 'nudge';
export type Tier='rules'|'embedding'|'llm'|'fallback';
export interface ConditionGroup { weekday_in?:string[]; hour_gte?:number; hour_lt?:number; weekend?:boolean; day_of_month_gte?:number; day_of_month_lte?:number; days_to_month_end_lte?:number }
export interface RulePage { id:string; title:string; owner:string; last_updated:string; severity:Severity; reversibility:Reversibility; tags:string[]; content:string; ruleIds:string[]; intent_patterns:string[]; conditions:ConditionGroup[]; questions:string[]; exemplars:string[] }
export interface Context { now:string; weekday:string; dayOfMonth:number; daysToMonthEnd:number }
export interface Verdict { verdict:VerdictKind; rule_ids:string[]; confidence:number; reasoning:string; clarifying_questions:string[]; tier:Tier; tier_detail:string; fallback_reason?:string }
export interface JudgeInput { request:string; context:Context; rules:RulePage[] }
export interface Judge { judge(input:JudgeInput):Promise<Verdict>; provider:string; model:string }
export interface PolicyResult { action:Action; policy_row:string }
export interface Decision { id:string; timestamp:string; request:string; user?:string; context:Context; retrieved_page_ids:string[]; verdict:Verdict; action:Action; policy_row:string; latency_ms:number; provider:string; model:string; override:null|string; seeded?:boolean }
