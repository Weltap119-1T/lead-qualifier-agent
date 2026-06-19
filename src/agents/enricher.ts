import Anthropic from '@anthropic-ai/sdk';
import { LeadSubmission, ScoringResult, EnrichmentResult } from '../types';

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY! });

export async function enrichLead(
  lead: LeadSubmission,
  scoring: ScoringResult
): Promise<EnrichmentResult> {
  const prompt = `You are a B2B sales intelligence analyst. Enrich this lead with contextual insights to help a salesperson close the deal.

LEAD DATA:
Name: ${lead.name}
Email: ${lead.email} 
Company: ${lead.company || 'Unknown'}
Role: ${lead.role || 'Unknown'}
Message: ${lead.message}
Budget: ${lead.budget || 'Not mentioned'}
Timeline: ${lead.timeline || 'Not mentioned'}

SCORING CONTEXT:
Score: ${scoring.score}/10 (${scoring.priority} priority)
Key flags: ${scoring.flags.join(', ')}

Based on the email domain, company name, role, and message content, provide sales intelligence.

Respond ONLY with valid JSON in this exact format:
{
  "summary": "<2 sentence executive summary of this lead>",
  "estimatedCompanySize": "<Startup / SME / Mid-market / Enterprise>",
  "likelyIndustry": "<industry>",
  "decisionMakerSignals": ["signal1", "signal2"],
  "recommendedApproach": "<specific tactical advice for first outreach>",
  "followUpUrgency": "<Within 1 hour / Within 4 hours / Within 24 hours / Within 48 hours>"
}`;

  const response = await client.messages.create({
    model: 'claude-3-5-haiku-20241022',
    max_tokens: 768,
    messages: [{ role: 'user', content: prompt }],
  });

  const text = response.content[0].type === 'text' ? response.content[0].text : '';
  const clean = text.replace(/```json|```/g, '').trim();
  return JSON.parse(clean) as EnrichmentResult;
}
