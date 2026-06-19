#!/usr/bin/env node
// Quick test script — run with: node test-webhook.js
// Make sure the server is running first: npm run dev

const payload = {
  name: "Sarah Chen",
  email: "sarah.chen@techcorp.io",
  company: "TechCorp",
  role: "Head of Operations",
  message: "Hi, we're looking to automate our customer onboarding pipeline. Currently it takes our team 3 hours per customer and we're scaling fast — onboarding 50+ customers a month. We need something that can handle document collection, verification and welcome emails automatically. Budget is around $8,000 and we need this live within 6 weeks.",
  budget: "$8,000",
  timeline: "6 weeks",
  source: "website_contact_form"
};

async function testWebhook() {
  const res = await fetch('http://localhost:3000/webhook/lead', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Webhook-Secret': process.env.WEBHOOK_SECRET || 'test-secret'
    },
    body: JSON.stringify(payload)
  });

  const data = await res.json();
  console.log('Response:', res.status, data);
  console.log('\nCheck your Telegram for the lead alert in ~5 seconds...');
}

testWebhook().catch(console.error);
