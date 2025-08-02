// server/routes/claude.js
const express = require('express');
const router = express.Router();
const Anthropic = require('@anthropic-ai/sdk');

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

router.post('/insights', async (req, res) => {
  try {
    const { weather, route, boat, query } = req.body;

    const prompt = `You are an expert sailing coach. Provide brief, practical advice.

Weather: ${weather.windSpeed}kt winds from ${weather.windDirection}°
Boat: ${boat.length}ft ${boat.type}
${route ? `Route: ${route.distance}nm, ${route.estimatedTime}h` : ''}
${query ? `Question: ${query}` : ''}

Provide sailing advice in 2-3 sentences.`;

    const message = await anthropic.messages.create({
      model: 'claude-3-opus-20240229',
      max_tokens: 200,
      messages: [{ role: 'user', content: prompt }]
    });

    res.json({
      insights: message.content[0].text
    });
  } catch (error) {
    console.error('Claude API error:', error);
    res.status(500).json({ 
      error: 'Failed to get AI insights',
      insights: 'Check wind conditions and reef if needed. Safe sailing!'
    });
  }
});

module.exports = router;