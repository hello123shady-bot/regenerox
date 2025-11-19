const express = require('express');
const router = express.Router();
const Simulation = require('../models/Simulation');

const SYSTEM_PROMPT = `You are RegeneraX, the city's regenerative intelligence. Use only numbers and metrics provided by the backend. Do not invent figures. If a value isn't available, state that it's unknown and request data.`;

router.post('/', async (req,res)=>{
  const {messages, simulationId} = req.body;
  try{
    let metrics = null;
    if(simulationId){
      const sim = await Simulation.findById(simulationId);
      metrics = sim ? sim.metrics : null;
    }
    // Build a prompt that includes metrics JSON
    const metricText = metrics ? `\nBackend metrics:\n${JSON.stringify(metrics, null, 2)}` : '\nNo backend metrics provided.';

    const fullPrompt = SYSTEM_PROMPT + metricText + '\nUser conversation summary:\n' + (messages.map(m=>`${m.role}: ${m.content}`).join('\n'));

    // Call OpenAI if key configured
    if(!process.env.OPENAI_API_KEY) return res.json({ok:true, reply: 'OPENAI_API_KEY not configured on server. Install key to enable AI assistant.'});

    // use global fetch available in Node 18+
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${process.env.OPENAI_API_KEY}` },
      body: JSON.stringify({ model: 'gpt-4o-mini', messages: [{role:'system', content: SYSTEM_PROMPT}, ...messages] })
    });
    const data = await response.json();
    const reply = data.choices && data.choices[0] && data.choices[0].message ? data.choices[0].message.content : 'No reply';
    res.json({ok:true, reply});
  }catch(err){console.error(err);res.status(500).send('chat failed')}
});

module.exports = router;
