import dotenv from 'dotenv';
import express from 'express';
import axios from 'axios';

dotenv.config();

const app = express();
const port = process.env.PORT || 3000;
const tomoApiUrl = process.env.TOMO_FASTAPI_URL;

// Middleware
app.use(express.json());

// Health check endpoint
app.get('/', (req, res) => {
  res.json({ 
    message: "Tomo x402 API Gateway - Test Mode",
    version: "1.0.0-test",
    tomo_api_url: tomoApiUrl,
    status: "running"
  });
});

// Test proxy to existing Tomo API
app.post('/test-analyze', async (req, res) => {
  try {
    console.log('Testing connection to Tomo API...');
    const response = await axios.post(`${tomoApiUrl}/analyze`, req.body, {
      headers: {
        'Content-Type': 'application/json',
      },
      timeout: 30000
    });
    
    res.json({
      message: "Proxy connection successful!",
      tomo_response: response.data,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    res.status(500).json({ 
      error: `Tomo API connection failed: ${error.message}`,
      tomo_api_url: tomoApiUrl
    });
  }
});

// Start server
app.listen(port, () => {
  console.log(`🧪 Tomo API Test Gateway running on port ${port}`);
  console.log(`🔗 Testing connection to: ${tomoApiUrl}`);
  console.log('📝 Test endpoint: POST /test-analyze');
});

export default app;