const express = require('express');
const cors = require('cors');
const WebSocket = require('ws');

const app = express();
const PORT = 8000;

// Middleware
app.use(cors());
app.use(express.json());

// Store active WebSocket connections
const clients = new Map();

// Finnhub WebSocket connection
const FINNHUB_API_KEY = 'your api key here';
let finnhubWs = null;
const subscribedSymbols = new Set();

function connectToFinnhub() {
  finnhubWs = new WebSocket(`wss://ws.finnhub.io?token=${FINNHUB_API_KEY}`);
  
  finnhubWs.on('open', () => {
    console.log('✅ Connected to Finnhub WebSocket');
    
    // Resubscribe to all symbols if reconnecting
    subscribedSymbols.forEach(symbol => {
      finnhubWs.send(JSON.stringify({
        'type': 'subscribe',
        'symbol': symbol
      }));
    });
  });
  
  finnhubWs.on('message', (data) => {
    try {
      const message = JSON.parse(data);
      
      // Broadcast to all connected clients
      clients.forEach((ws) => {
        if (ws.readyState === WebSocket.OPEN) {
          ws.send(JSON.stringify(message));
        }
      });
    } catch (err) {
      console.error('Error parsing Finnhub message:', err);
    }
  });
  
  finnhubWs.on('error', (error) => {
    console.error('❌ Finnhub WebSocket error:', error);
  });
  
  finnhubWs.on('close', () => {
    console.log('🔌 Finnhub WebSocket closed. Reconnecting...');
    setTimeout(connectToFinnhub, 3000);
  });
}

// Initialize Finnhub connection
connectToFinnhub();

// Create WebSocket server for clients
const wss = new WebSocket.Server({ noServer: true });

wss.on('connection', (ws, req) => {
  const clientId = Date.now() + Math.random();
  clients.set(clientId, ws);
  
  console.log(`🎉 New client connected. Total clients: ${clients.size}`);
  
  ws.on('message', (message) => {
    try {
      const data = JSON.parse(message);
      
      if (data.type === 'subscribe' && data.symbol) {
        console.log(`📊 Subscribing to ${data.symbol}`);
        subscribedSymbols.add(data.symbol);
        
        if (finnhubWs && finnhubWs.readyState === WebSocket.OPEN) {
          finnhubWs.send(JSON.stringify({
            'type': 'subscribe',
            'symbol': data.symbol
          }));
        }
      }
      
      if (data.type === 'unsubscribe' && data.symbol) {
        console.log(`🚫 Unsubscribing from ${data.symbol}`);
        subscribedSymbols.delete(data.symbol);
        
        if (finnhubWs && finnhubWs.readyState === WebSocket.OPEN) {
          finnhubWs.send(JSON.stringify({
            'type': 'unsubscribe',
            'symbol': data.symbol
          }));
        }
      }
    } catch (err) {
      console.error('Error handling client message:', err);
    }
  });
  
  ws.on('close', () => {
    clients.delete(clientId);
    console.log(`👋 Client disconnected. Total clients: ${clients.size}`);
  });
  
  ws.on('error', (error) => {
    console.error('Client WebSocket error:', error);
  });
});

// REST API Endpoints

// Get current stock price
app.get('/api/stock/:symbol', async (req, res) => {
  const { symbol } = req.params;
  
  try {
    const fetch = (await import('node-fetch')).default;
    const response = await fetch(
      `https://finnhub.io/api/v1/quote?symbol=${symbol}&token=${FINNHUB_API_KEY}`
    );
    const data = await response.json();
    
    res.json({
      symbol: symbol,
      currentPrice: data.c,
      change: data.d,
      percentChange: data.dp,
      high: data.h,
      low: data.l,
      open: data.o,
      previousClose: data.pc,
      timestamp: Date.now()
    });
  } catch (error) {
    console.error('Error fetching stock data:', error);
    res.status(500).json({ error: 'Failed to fetch stock data' });
  }
});

// Get historical data
app.get('/api/history/:symbol', async (req, res) => {
  const { symbol } = req.params;
  const { from, to } = req.query;
  
  try {
    const fetch = (await import('node-fetch')).default;
    const response = await fetch(
      `https://finnhub.io/api/v1/stock/candle?symbol=${symbol}&resolution=1&from=${from}&to=${to}&token=${FINNHUB_API_KEY}`
    );
    const data = await response.json();
    
    if (data.s === 'ok') {
      const formattedData = data.t.map((timestamp, index) => ({
        time: new Date(timestamp * 1000).toLocaleTimeString(),
        price: data.c[index],
        open: data.o[index],
        high: data.h[index],
        low: data.l[index],
        volume: data.v[index]
      }));
      
      res.json(formattedData);
    } else {
      res.status(404).json({ error: 'No data available' });
    }
  } catch (error) {
    console.error('Error fetching historical data:', error);
    res.status(500).json({ error: 'Failed to fetch historical data' });
  }
});

// Get popular stocks list
app.get('/api/stocks/popular', (req, res) => {
  const popularStocks = [
    { symbol: 'AAPL', name: 'Apple Inc.' },
    { symbol: 'TSLA', name: 'Tesla, Inc.' },
    { symbol: 'GOOGL', name: 'Alphabet Inc.' },
    { symbol: 'MSFT', name: 'Microsoft Corporation' },
    { symbol: 'AMZN', name: 'Amazon.com, Inc.' },
    { symbol: 'META', name: 'Meta Platforms, Inc.' },
    { symbol: 'NVDA', name: 'NVIDIA Corporation' },
    { symbol: 'AMD', name: 'Advanced Micro Devices, Inc.' }
  ];
  
  res.json(popularStocks);
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    timestamp: new Date().toISOString(),
    connectedClients: clients.size,
    subscribedSymbols: Array.from(subscribedSymbols)
  });
});

// Start HTTP server
const server = app.listen(PORT, () => {
  console.log(`🚀 Backend server running on http://localhost:${PORT}`);
  console.log(`📊 WebSocket server ready`);
  console.log(`🔗 API endpoints available at http://localhost:${PORT}/api`);
});

// Upgrade HTTP server to handle WebSocket connections
server.on('upgrade', (request, socket, head) => {
  wss.handleUpgrade(request, socket, head, (ws) => {
    wss.emit('connection', ws, request);
  });
});

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('\n🛑 Shutting down gracefully...');
  
  if (finnhubWs) {
    finnhubWs.close();
  }
  
  clients.forEach((ws) => {
    ws.close();
  });
  
  server.close(() => {
    console.log('✅ Server closed');
    process.exit(0);
  });
});