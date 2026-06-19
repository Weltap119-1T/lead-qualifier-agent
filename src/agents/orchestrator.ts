import { LeadSubmission, QualifiedLead } from '../types';
import { scoreLead } from './scorer';
import { enrichLead } from './enricher';
import { sendTelegramAlert } from './notifier';
import { saveLead } from '../storage';

export async function runLeadPipeline(submission: LeadSubmission): Promise<QualifiedLead> {
  console.log(`[Orchestrator] Processing lead from ${submission.email}`);

  // Stage 1: Score
  console.log('[Orchestrator] Stage 1 — Scoring lead...');
  const scoring = await scoreLead(submission);
  console.log(`[Orchestrator] Score: ${scoring.score}/10 (${scoring.priority})`);

  // Stage 2: Enrich
  console.log('[Orchestrator] Stage 2 — Enriching lead...');
  const enrichment = await enrichLead(submission, scoring);
  console.log(`[Orchestrator] Industry: ${enrichment.likelyIndustry}`);

  // Stage 3: Assemble
  const qualifiedLead: QualifiedLead = {
    submission,
    scoring,
    enrichment,
    processedAt: new Date().toISOString(),
  };

  // Stage 4: Persist
  console.log('[Orchestrator] Stage 3 — Saving to Supabase...');
  const saved = await saveLead(qualifiedLead);
  if (saved.id) qualifiedLead.id = saved.id;

  // Stage 5: Notify (only HIGH and MEDIUM — filter out noise)
  if (scoring.priority !== 'LOW') {
    console.log('[Orchestrator] Stage 4 — Sending Telegram alert...');
    await sendTelegramAlert(qualifiedLead);
  } else {
    console.log('[Orchestrator] Stage 4 — LOW priority lead, skipping Telegram alert');
  }

  console.log(`[Orchestrator] Pipeline complete for ${submission.email}`);
  return qualifiedLead;
}
