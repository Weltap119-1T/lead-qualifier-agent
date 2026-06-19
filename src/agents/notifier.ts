import { QualifiedLead } from '../types';

const PRIORITY_EMOJI: Record<string, string> = {
  HIGH: '🔴',
  MEDIUM: '🟡',
  LOW: '🟢',
};

function formatLeadMessage(lead: QualifiedLead): string {
  const { submission: s, scoring, enrichment } = lead;
  const emoji = PRIORITY_EMOJI[scoring.priority];

  return [
    `${emoji} *NEW LEAD — ${scoring.priority} PRIORITY*`,
    ``,
    `*👤 Contact*`,
    `Name: ${s.name}`,
    `Email: ${s.email}`,
    `Company: ${s.company || 'Unknown'}`,
    `Role: ${s.role || 'Unknown'}`,
    ``,
    `*📊 AI Score: ${scoring.score}/10*`,
    scoring.reasoning.map((r) => `• ${r}`).join('\n'),
    ``,
    `*🚩 Flags*`,
    scoring.flags.map((f) => `• ${f}`).join('\n'),
    ``,
    `*🔍 Intelligence*`,
    `Industry: ${enrichment.likelyIndustry}`,
    `Company size: ${enrichment.estimatedCompanySize}`,
    `Follow up: ${enrichment.followUpUrgency}`,
    ``,
    `*💡 Recommended Approach*`,
    enrichment.recommendedApproach,
    ``,
    `*💬 Original Message*`,
    `_${s.message.slice(0, 300)}${s.message.length > 300 ? '...' : ''}_`,
    ``,
    `Budget: ${s.budget || 'Not mentioned'}`,
    `Timeline: ${s.timeline || 'Not mentioned'}`,
    `Source: ${s.source || 'Direct'}`,
  ].join('\n');
}

export async function sendTelegramAlert(lead: QualifiedLead): Promise<void> {
  const token = process.env.TELEGRAM_BOT_TOKEN!;
  const chatId = process.env.TELEGRAM_CHAT_ID!;
  const text = formatLeadMessage(lead);

  const url = `https://api.telegram.org/bot${token}/sendMessage`;

  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      chat_id: chatId,
      text,
      parse_mode: 'Markdown',
    }),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Telegram API error: ${error}`);
  }
}
