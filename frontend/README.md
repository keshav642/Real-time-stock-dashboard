# 📈 Real-Time Stock Market Dashboard

A full-stack real-time stock market application built using **React, Node.js, WebSocket, and Finnhub API**.

## 🚀 Features
- Live stock price updates using WebSocket
- Real-time chart visualization (Chart.js)
- Company stocks, indices & forex support
- Backend acts as a secure proxy to Finnhub API
- Clean UI with live connection status

## 🛠 Tech Stack
**Frontend**
- React (Vite)
- Chart.js
- WebSocket

**Backend**
- Node.js
- Express
- ws (WebSocket)
- Finnhub API

## 🔄 How Real-Time Data Works
1. React connects to backend via WebSocket
2. Backend subscribes to Finnhub WebSocket
3. Live trade data is streamed to frontend
4. Chart updates in real time

## ⚠️ Note
Finnhub free plan may provide slightly delayed or aggregated real-time data, but all prices are market-based.

## ▶️ Run Locally

### Backend
```bash
cd backend
npm install
node server.js

   Frontend
cd frontend
npm install
npm run dev
  
  👨‍💻 Author

  Keshav
  