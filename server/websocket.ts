
import { Server as HTTPServer } from "http";
import { WebSocketServer, WebSocket } from "ws";

interface MarketData {
  symbol: string;
  timestamp: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume?: number;
}

interface TradingSignal {
  id: string;
  type: 'ema_cross' | 'rsi' | 'macd' | 'ai_prediction';
  direction: 'bullish' | 'bearish';
  symbol: string;
  timestamp: string;
  confidence: number;
  description: string;
  source: 'rule' | 'ml';
}

export function setupWebSocket(server: HTTPServer) {
  const wss = new WebSocketServer({ server, path: '/api/ws' });

  wss.on('connection', (ws: WebSocket) => {
    console.log('Client connected to WebSocket');

    // Send initial connection confirmation
    ws.send(JSON.stringify({ type: 'connected', message: 'WebSocket connected' }));

    // Handle incoming messages from client
    ws.on('message', (message: string) => {
      try {
        const data = JSON.parse(message.toString());
        
        if (data.type === 'subscribe') {
          // Client subscribing to a symbol
          console.log(`Client subscribed to ${data.symbol}`);
        }
      } catch (error) {
        console.error('WebSocket message error:', error);
      }
    });

    ws.on('close', () => {
      console.log('Client disconnected from WebSocket');
    });
  });

  // Simulate live data updates (replace with actual data source)
  const broadcastMarketData = () => {
    const symbols = ['EUR/USD', 'BTC/USD', 'GBP/USD', 'ETH/USD', 'NIFTY50'];
    
    wss.clients.forEach((client) => {
      if (client.readyState === WebSocket.OPEN) {
        symbols.forEach(symbol => {
          const basePrice = symbol === 'BTC/USD' ? 45000 : symbol === 'ETH/USD' ? 2500 : 1.0850;
          const volatility = symbol.includes('BTC') ? 100 : symbol.includes('ETH') ? 10 : 0.0010;
          
          const marketData: MarketData = {
            symbol,
            timestamp: Date.now(),
            open: basePrice + (Math.random() - 0.5) * volatility,
            high: basePrice + Math.random() * volatility,
            low: basePrice - Math.random() * volatility,
            close: basePrice + (Math.random() - 0.5) * volatility,
            volume: Math.floor(Math.random() * 10000),
          };

          client.send(JSON.stringify({
            type: 'marketData',
            data: marketData,
          }));
        });
      }
    });
  };

  // Broadcast signals periodically
  const broadcastSignals = () => {
    wss.clients.forEach((client) => {
      if (client.readyState === WebSocket.OPEN) {
        const signalTypes: TradingSignal['type'][] = ['ema_cross', 'rsi', 'macd', 'ai_prediction'];
        const randomType = signalTypes[Math.floor(Math.random() * signalTypes.length)];
        
        const signal: TradingSignal = {
          id: Date.now().toString(),
          type: randomType,
          direction: Math.random() > 0.5 ? 'bullish' : 'bearish',
          symbol: ['EUR/USD', 'BTC/USD', 'NIFTY50'][Math.floor(Math.random() * 3)],
          timestamp: new Date().toLocaleTimeString(),
          confidence: Math.floor(Math.random() * 30) + 60,
          description: `${randomType.toUpperCase()} signal detected`,
          source: randomType === 'ai_prediction' ? 'ml' : 'rule',
        };

        client.send(JSON.stringify({
          type: 'signal',
          data: signal,
        }));
      }
    });
  };

  // Update market data every 1 second
  setInterval(broadcastMarketData, 1000);
  
  // Send new signals every 5-15 seconds
  setInterval(broadcastSignals, Math.random() * 10000 + 5000);

  return wss;
}
