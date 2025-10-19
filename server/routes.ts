import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupWebSocket } from "./websocket";
import { getFirebaseDatabase } from './firebase';
import { FirebaseStorageService } from './services/firebaseStorage';

export async function registerRoutes(app: Express): Promise<Server> {
  const firebaseDb = getFirebaseDatabase();
  const firebaseStorage = firebaseDb ? new FirebaseStorageService(firebaseDb) : null;

  // API endpoints for historical data
  app.get("/api/historical/:symbol", async (req, res) => {
    const { symbol } = req.params;
    const { timeframe = '15m', limit = 100 } = req.query;
    
    // Try to get data from Firebase first
    if (firebaseStorage) {
      try {
        const candles = await firebaseStorage.getRecentCandles(symbol, Number(limit));
        if (candles.length > 0) {
          const data = candles.map(c => ({
            x: c.timestamp,
            o: c.open,
            h: c.high,
            l: c.low,
            c: c.close,
          }));
          return res.json({ symbol, timeframe, data });
        }
      } catch (error) {
        console.error('Error fetching from Firebase:', error);
      }
    }
    
    // Fallback: Generate historical data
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

  app.get("/api/metrics", async (req, res) => {
    // Try to get metrics from Firebase first
    if (firebaseStorage) {
      try {
        const metrics = await firebaseStorage.getMetrics();
        return res.json({
          totalSignals: metrics.totalSignals || 0,
          winRate: typeof metrics.winRate === 'number' ? metrics.winRate.toFixed(1) : '0.0',
          avgConfidence: typeof metrics.avgConfidence === 'number' ? metrics.avgConfidence.toFixed(0) : '0',
          status: 'online',
          latency: Math.floor(Math.random() * 100) + 50,
        });
      } catch (error) {
        console.error('Error fetching metrics from Firebase:', error);
      }
    }
    
    // Fallback: Random metrics
    res.json({
      totalSignals: Math.floor(Math.random() * 50) + 20,
      winRate: (Math.random() * 20 + 60).toFixed(1),
      avgConfidence: (Math.random() * 15 + 70).toFixed(0),
      status: 'online',
      latency: Math.floor(Math.random() * 100) + 50,
    });
  });

  // Get recent signals from Firebase
  app.get("/api/signals", async (req, res) => {
    const { symbol, limit = 50 } = req.query;
    
    if (!firebaseStorage) {
      return res.json({ signals: [] });
    }
    
    try {
      const signals = await firebaseStorage.getRecentSignals(
        symbol as string | undefined,
        Number(limit)
      );
      res.json({ signals });
    } catch (error) {
      console.error('Error fetching signals from Firebase:', error);
      res.status(500).json({ error: 'Failed to fetch signals' });
    }
  });

  // Get signal performance analytics
  app.get("/api/analytics/signals", async (req, res) => {
    const { symbol, type } = req.query;
    
    if (!firebaseStorage) {
      return res.json({
        totalSignals: 0,
        byType: {},
        bySymbol: {},
        winRate: 0,
      });
    }
    
    try {
      const signals = await firebaseStorage.getRecentSignals(
        symbol as string | undefined,
        1000
      );
      
      // Calculate analytics
      const analytics = {
        totalSignals: signals.length,
        byType: {} as Record<string, number>,
        bySymbol: {} as Record<string, number>,
        byDirection: {
          bullish: 0,
          bearish: 0,
          neutral: 0,
        },
        avgConfidence: 0,
      };
      
      let totalConfidence = 0;
      
      signals.forEach(signal => {
        // Count by type
        analytics.byType[signal.type] = (analytics.byType[signal.type] || 0) + 1;
        
        // Count by symbol
        analytics.bySymbol[signal.symbol] = (analytics.bySymbol[signal.symbol] || 0) + 1;
        
        // Count by direction
        if (signal.direction === 'bullish') analytics.byDirection.bullish++;
        else if (signal.direction === 'bearish') analytics.byDirection.bearish++;
        else analytics.byDirection.neutral++;
        
        totalConfidence += signal.confidence;
      });
      
      analytics.avgConfidence = signals.length > 0 
        ? totalConfidence / signals.length 
        : 0;
      
      res.json(analytics);
    } catch (error) {
      console.error('Error fetching signal analytics:', error);
      res.status(500).json({ error: 'Failed to fetch analytics' });
    }
  });

  const httpServer = createServer(app);
  
  // Setup WebSocket for live data streaming
  setupWebSocket(httpServer);

  return httpServer;
}
