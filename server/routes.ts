import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupWebSocket } from "./websocket";

export async function registerRoutes(app: Express): Promise<Server> {
  // API endpoints for historical data
  app.get("/api/historical/:symbol", (req, res) => {
    const { symbol } = req.params;
    const { timeframe = '15m', limit = 100 } = req.query;
    
    // Generate historical data (replace with actual data source)
    const data = Array.from({ length: Number(limit) }, (_, i) => {
      const basePrice = symbol === 'BTC/USD' ? 45000 : 
                       symbol === 'ETH/USD' ? 2500 : 
                       symbol === 'NIFTY50' ? 21500 : 
                       1.0850;
      const volatility = symbol.includes('BTC') ? 100 : 
                        symbol.includes('ETH') ? 10 : 
                        symbol === 'NIFTY50' ? 50 : 
                        0.0010;
      const trend = i * (volatility * 0.01);
      const random = (Math.random() - 0.5) * volatility;
      
      const open = basePrice + trend + random;
      const close = open + (Math.random() - 0.5) * volatility;
      const high = Math.max(open, close) + Math.random() * volatility * 0.5;
      const low = Math.min(open, close) - Math.random() * volatility * 0.5;
      
      return {
        x: Date.now() - (Number(limit) - i) * 60000,
        o: open,
        h: high,
        l: low,
        c: close,
      };
    });

    res.json({ symbol, timeframe, data });
  });

  app.get("/api/metrics", (req, res) => {
    res.json({
      totalSignals: Math.floor(Math.random() * 50) + 20,
      winRate: (Math.random() * 20 + 60).toFixed(1),
      avgConfidence: (Math.random() * 15 + 70).toFixed(0),
      status: 'online',
      latency: Math.floor(Math.random() * 100) + 50,
    });
  });

  const httpServer = createServer(app);
  
  // Setup WebSocket for live data streaming
  setupWebSocket(httpServer);

  return httpServer;
}
