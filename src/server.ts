import 'dotenv/config';
import express, { Request, Response, NextFunction } from 'express';
import { runLeadPipeline } from './agents/orchestrator';
import { getLeads } from './storage';
import { LeadSubmission } from './types';

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

// Webhook authentication middleware
function authenticateWebhook(req: Request, res: Response, next: NextFunction): void {
  const secret = req.headers['x-webhook-secret'];
  if (secret !== process.env.WEBHOOK_SECRET) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }
  next();
}

// Health check
app.get('/health', (_req: Request, res: Response) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Main webhook — receives lead form submissions
app.post('/webhook/lead', authenticateWebhook, async (req: Request, res: Response) => {
  const body = req.body as Partial<LeadSubmission>;

  // Validate required fields
  if (!body.name || !body.email || !body.message) {
    res.status(400).json({
      error: 'Missing required fields: name, email, message',
    });
    return;
  }

  // Respond immediately — pipeline runs async
  res.status(202).json({
    status: 'accepted',
    message: 'Lead received and queued for processing',
  });

  // Run pipeline in background
  try {
    await runLeadPipeline({
      name: body.name,
      email: body.email,
      company: body.company,
      role: body.role,
      message: body.message,
      budget: body.budget,
      timeline: body.timeline,
      source: body.source || req.headers['referer'] || 'direct',
    });
  } catch (error) {
    console.error('[Server] Pipeline error:', error);
  }
});

// Get all leads (optional: filter by priority)
app.get('/leads', async (req: Request, res: Response) => {
  try {
    const priority = req.query.priority as string | undefined;
    const leads = await getLeads(priority);
    res.json({ count: leads.length, leads });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch leads' });
  }
});

app.listen(PORT, () => {
  console.log(`\n🎯 Lead Qualifier Agent running on http://localhost:${PORT}`);
  console.log(`   POST /webhook/lead  — submit a lead`);
  console.log(`   GET  /leads         — view qualified leads\n`);
});

export default app;
