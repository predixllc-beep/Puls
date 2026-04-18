const express = require('express');
const app = express();
app.use(express.json());

// For OpenClaw logging we will make a fast internal POST to NextJS API gateway instead of importing DB direct 
// so we don't need TS or Babel in this pure JS microservice.
const APP_GATEWAY_URL = process.env.APP_URL || 'http://127.0.0.1:3000';

async function logToDB(tool, input, output) {
  try {
     const res = await fetch(`${APP_GATEWAY_URL}/api/ai/internal-log`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ agent_name: 'OpenClaw', action: tool, input, output })
     });
     // non-blocking
  } catch(e) {
     console.error('[OpenClaw] Backup DB Sync Failed', e.message);
  }
}

// Tool Registry
const tools = {
  upload_video: (params) => ({ status: 'success', message: 'Video uploaded', params }),
  analyze_content: (params) => ({ status: 'success', virality_score: Math.random() * 100 }),
  score_user: (params) => ({ status: 'success', health_score: Math.floor(Math.random() * 100) }),
  detect_fraud: (params) => ({ status: 'success', fraud_risk: Math.random() < 0.1 ? 'high' : 'low' }),
  execute_trade: (params) => ({ status: 'success', trade_id: 'tr_' + Date.now() })
};

app.post('/run', async (req, res) => {
  const { tool, params } = req.body;
  
  console.log(`[OpenClaw] Received execution request for tool: ${tool}`);
  
  if (!tools[tool]) {
    console.error(`[OpenClaw] Tool not found: ${tool}`);
    return res.status(404).json({ error: 'Tool not found in registry' });
  }

  try {
    const result = tools[tool](params || {});
    console.log(`[OpenClaw] Execution successful for tool: ${tool}`);
    res.json({ success: true, result });
    
    logToDB(tool, params || {}, result);
  } catch (error) {
    console.error(`[OpenClaw] Error executing tool: ${tool}`, error);
    res.status(500).json({ error: error.message || 'Internal error' });
    logToDB(tool, params || {}, { error: error.message });
  }
});

const PORT = 3001;
app.listen(PORT, '0.0.0.0', () => {
  console.log(`[OpenClaw] Runtime isolated service listening on localhost:${PORT}`);
});
