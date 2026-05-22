const express = require('express');
const router = express.Router();
const axios = require('axios');

const LM_STUDIO_URL = 'http://127.0.0.1:1234';

// Get available models
router.get('/models', async (req, res) => {
  try {
    const response = await axios.get(`${LM_STUDIO_URL}/v1/models`, {
      timeout: 5000,
    });
    res.json(response.data);
  } catch (err) {
    console.error('Error fetching models from LM Studio:', err.message);
    res.status(500).json({ error: 'Could not connect to LM Studio server', details: err.message });
  }
});

// Send chat message to LM Studio (OpenAI-compatible endpoint)
router.post('/chat', async (req, res) => {
  try {
    const { model, messages, temperature } = req.body;

    if (!model || !messages) {
      return res.status(400).json({ error: 'Missing model or messages' });
    }

    const response = await axios.post(`${LM_STUDIO_URL}/v1/chat/completions`, {
      model,
      messages,
      temperature: temperature || 0.7,
      stream: false,
    }, {
      timeout: 60000,
    });

    res.json(response.data);
  } catch (err) {
    console.error('Error calling LM Studio:', err.message);
    res.status(500).json({ error: 'LM Studio error', details: err.message });
  }
});

module.exports = router;
