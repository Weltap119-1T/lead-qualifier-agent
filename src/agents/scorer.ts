import Anthropic from '@anthropic-ai/sdk';
import { LeadSubmission, ScoringResult } from '../types';

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY! });

const HIGH = parseInt(process.env.HIGH_PRIORITY_THRESHOLD || '7');
const LOW = parseInt(process.env.LOW_PRIORITY_THRESHOLD || '4');

function getPriority(score: number): 'HIGH' | 'MEDIUM' | 'LOW' {
  if (score >= HIGH) return 'HIGH';
  if (score >= LOW) return 'MEDIUM';
  return 'LOW';
}

export async function scoreLead(lead: LeadSubmission): Promise<ScoringResult> {
  const prompt = `You are a B2B sales qualification expert. Score this inbound lead from 1-10 based on buying intent and quality.

LEAD DATA:
Name: ${lead.name}
Email: ${lead.email}
Company: ${lead.company || 'Not provided'}
Role: ${lead.role || 'Not provided'}
Budget: ${lead.budget || 'Not mentioned'}
Timeline: ${lead.timeline || 'Not mentioned'}
Message: ${lead.message}

SCORING CRITERIA:
- Budget clarity and size (0-2 pts)
- Timeline urgency (0-2 pts)  
- Specificity of requirements (0-2 pts)
- Decision maker signals (0-2 pts)
- Company/role seniority indicators (0-2 pts)

Respond ONLY with valid JSON in this exact format:
{
  "score": <number 1-10>,
  "reasoning": ["reason 1", "reason 2", "reason 3"],
  "flags": ["flag1", "flag2"]
}

flags should highlight any red flags (e.g. "No budget mentioned", "Vague requirements") or green flags (e.g. "Urgent timeline", "C-suite contact").`;

  const response = await client.messages.create({
    model: 'claude-3-5-haiku-20241022',
    max_tokens: 512,
    messages: [{ role: 'user', content: prompt }],
  });

  const text = response.content[0].type === 'text' ? response.content[0].text : '';
  const clean = text.replace(/```json|```/g, '').trim();
  const parsed = JSON.parse(clean) as { score: number; reasoning: string[]; flags: string[] };

  return {
    score: parsed.score,
    priority: getPriority(parsed.score),
    reasoning: parsed.reasoning,
    flags: parsed.flags,
  };
}
