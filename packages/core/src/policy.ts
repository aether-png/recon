import type { PolicyResult, Verdict, Severity, Reversibility } from './types.js';

// Code owns this ordered table; the model never picks an action.
export function applyPolicy(v:Verdict, risk?:{severity:Severity; reversibility:Reversibility}):PolicyResult {
  // Row 1: uncertain judgments need user confirmation.
  if (v.confidence < .5 || v.verdict === 'unknown') return { action:'ask', policy_row:'low confidence or unknown verdict -> ask' };
  // Row 2: explicit fit stays quiet.
  if (v.verdict === 'fits') return { action:'allow', policy_row:'fits -> allow' };
  // Row 3: missing policy is allowed but becomes a docs gap.
  if (v.verdict === 'no_policy_covers') return { action:'allow_and_log_gap', policy_row:'no policy covers -> allow and log gap' };
  // Row 4: severe irreversible conflict blocks pending sign-off.
  if (risk?.severity === 'high' && risk.reversibility === 'hard' && v.confidence >= .7) return { action:'block_until_signoff', policy_row:'high severity and hard reversibility at confidence >= 0.7 -> block' };
  // Row 5: either remaining high-risk dimension requires acknowledgement.
  if (risk?.severity === 'high' || risk?.reversibility === 'hard') return { action:'ask', policy_row:'high severity or hard reversibility -> ask' };
  // Row 6: lower-risk conflict is a nudge.
  return { action:'nudge', policy_row:'other conflict -> nudge' };
}
