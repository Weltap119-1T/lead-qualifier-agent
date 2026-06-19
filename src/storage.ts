import { createClient } from '@supabase/supabase-js';
import { QualifiedLead } from './types';

const client = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_KEY!
);

export async function saveLead(lead: QualifiedLead): Promise<QualifiedLead> {
  const { data, error } = await client
    .from('qualified_leads')
    .insert({
      name: lead.submission.name,
      email: lead.submission.email,
      company: lead.submission.company,
      role: lead.submission.role,
      message: lead.submission.message,
      budget: lead.submission.budget,
      timeline: lead.submission.timeline,
      source: lead.submission.source,
      score: lead.scoring.score,
      priority: lead.scoring.priority,
      scoring: lead.scoring,
      enrichment: lead.enrichment,
      processed_at: lead.processedAt,
    })
    .select('id')
    .single();

  if (error) {
    console.error('[Storage] Failed to save lead:', error.message);
    return lead;
  }

  return { ...lead, id: data.id };
}

export async function getLeads(priority?: string): Promise<QualifiedLead[]> {
  let query = client
    .from('qualified_leads')
    .select('*')
    .order('processed_at', { ascending: false });

  if (priority) {
    query = query.eq('priority', priority);
  }

  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return data || [];
}
