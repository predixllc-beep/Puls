const express = require('express');
const app = express();
app.use(express.json());

const APP_GATEWAY_URL = process.env.APP_URL || 'http://127.0.0.1:3000';

async function logToDB(action, input, output) {
  try {
     const res = await fetch(`${APP_GATEWAY_URL}/api/ai/internal-log`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ agent_name: 'OASIS', action, input, output })
     });
  } catch(e) {
     console.error('[OASIS] Backup DB Sync Failed', e.message);
  }
}

app.post('/simulate', async (req, res) => {
  const { content, iterations } = req.body;
  console.log(`[OASIS] Starting simulation with ${iterations} iterations for content: ${content?.substring(0, 30)}...`);
  
  // Generating simulated outcome
  const baseScore = Math.floor(Math.random() * 50) + 20;
  const viralityBoost = Math.random() > 0.8 ? 30 : 0;
  
  const virality_score = Math.min(100, baseScore + viralityBoost);
  const engagement = {
    likes: Math.floor(virality_score * 10 * Math.random()),
    shares: Math.floor(virality_score * 2 * Math.random()),
    comments: Math.floor(virality_score * 5 * Math.random()),
    views: Math.floor(virality_score * 100 * Math.random()) + 100
  };
  
  console.log(`[OASIS] Simulation complete. Score: ${virality_score}`);
  
  const output = {
    virality_score,
    engagement,
    simulated_agents: 10000
  };
  
  res.json(output);
  
  logToDB('simulate_virality', { content, iterations }, output);
});

const PORT = 3002;
app.listen(PORT, '0.0.0.0', () => {
  console.log(`[OASIS] Simulation engine running on localhost:${PORT}`);
});
