import dotenv from 'dotenv';
import express from 'express';
import { paymentMiddleware } from 'x402-express';
import axios from 'axios';

dotenv.config();

const app = express();
const port = process.env.PORT || 3000;
const tomoApiUrl = process.env.TOMO_FASTAPI_URL;
const payToAddress = process.env.PAY_TO_ADDRESS;
const facilitatorUrl = process.env.X402_FACILITATOR_URL;

// Middleware
app.use(express.json());

// x402 Payment Middleware Configuration
const paymentConfig = {
  "POST /analyze": {
    price: "$0.50",
    network: "base-sepolia",
    description: "Professional Solana memecoin risk analysis"
  },
  "POST /flow-prediction": {
    price: "$2.00", 
    network: "base-sepolia",
    description: "AI-powered whale flow prediction and market forecasting"
  },
  "POST /whale-portfolio": {
    price: "$1.50",
    network: "base-sepolia", 
    description: "Complete whale portfolio analysis and alpha detection"
  },
  "POST /whale-signals": {
    price: "$1.00",
    network: "base-sepolia",
    description: "Real-time whale activity signals"
  },
  "GET /whale-database": {
    price: "$0.25",
    network: "base-sepolia",
    description: "Access to 50+ tracked whale addresses database"
  }
};

// Apply x402 payment middleware
app.use(paymentMiddleware(
  payToAddress,
  paymentConfig,
  { url: facilitatorUrl }
));

// Health check endpoint (free)
app.get('/', (req, res) => {
  res.json({ 
    message: "Tomo x402 API Gateway - AI-Powered Solana Analysis",
    version: "1.0.0",
    endpoints: Object.keys(paymentConfig),
    pricing: "USDC payment via x402 protocol"
  });
});

// Proxy function to forward requests to FastAPI
async function proxyToTomoAPI(endpoint, data, paymentDetails) {
  try {
    const response = await axios.post(`${tomoApiUrl}${endpoint}`, data, {
      headers: {
        'Content-Type': 'application/json',
      },
      timeout: 30000
    });
    
    // Add payment transaction info to response
    return {
      ...response.data,
      payment_info: {
        transaction_hash: paymentDetails?.transactionHash || 'processing',
        amount_paid: paymentDetails?.amount || 'N/A',
        timestamp: new Date().toISOString()
      }
    };
  } catch (error) {
    throw new Error(`Tomo API Error: ${error.message}`);
  }
}

// Professional Risk Analysis Endpoint
app.post('/analyze', async (req, res) => {
  try {
    const paymentDetails = req.x402Payment;
    const result = await proxyToTomoAPI('/analyze', req.body, paymentDetails);
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Flow Prediction Endpoint  
app.post('/flow-prediction', async (req, res) => {
  try {
    const paymentDetails = req.x402Payment;
    const result = await proxyToTomoAPI('/flow-prediction', req.body, paymentDetails);
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Whale Portfolio Analysis Endpoint
app.post('/whale-portfolio', async (req, res) => {
  try {
    const paymentDetails = req.x402Payment;
    const result = await proxyToTomoAPI('/whale-portfolio', req.body, paymentDetails);
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Whale Signals Endpoint
app.post('/whale-signals', async (req, res) => {
  try {
    const paymentDetails = req.x402Payment;
    const result = await proxyToTomoAPI('/whale-signals', req.body, paymentDetails);
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Whale Database Endpoint
app.get('/whale-database', async (req, res) => {
  try {
    const paymentDetails = req.x402Payment;
    const result = await proxyToTomoAPI('/whale-database', {}, paymentDetails);
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Start server
app.listen(port, () => {
  console.log(`🚀 Tomo x402 API Gateway running on port ${port}`);
  console.log(`💰 Payment-protected endpoints: ${Object.keys(paymentConfig).length}`);
  console.log(`🔗 Proxying to: ${tomoApiUrl}`);
  console.log(`💳 USDC payments to: ${payToAddress}`);
});

export default app;