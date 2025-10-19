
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
  const FINNHUB_API_KEY = process.env.FINNHUB_API_KEY;

  // Finnhub WebSocket connection
  let finnhubWs: WebSocket | null = null;
  const priceCache = new Map<string, number>();

  // Symbol mapping for Finnhub API
  const symbolMapping: Record<string, string> = {
    'EUR/USD': 'OANDA:EUR_USD',
    'BTC/USD': 'BINANCE:BTCUSDT',
    'GBP/USD': 'OANDA:GBP_USD',
    'ETH/USD': 'BINANCE:ETHUSDT',
    'NIFTY50': 'NSE:NIFTY_50_IND'  // Nifty 50 index
  };

  const connectToFinnhub = () => {
    if (!FINNHUB_API_KEY) {
      console.error('FINNHUB_API_KEY not set in environment. Using simulated data fallback.');
      startSimulatedData();
      return;
    }

    console.log('Connecting to Finnhub with API key...');
    finnhubWs = new WebSocket(`wss://ws.finnhub.io?token=${FINNHUB_API_KEY}`);

    finnhubWs.on('open', () => {
      console.log('Connected to Finnhub WebSocket');
      
      // Subscribe to all symbols
      Object.values(symbolMapping).forEach(symbol => {
        finnhubWs?.send(JSON.stringify({ type: 'subscribe', symbol }));
        console.log(`Subscribed to ${symbol}`);
      });
    });

    finnhubWs.on('message', (data: Buffer) => {
      try {
        const message = JSON.parse(data.toString());
        
        if (message.type === 'trade' && message.data) {
          message.data.forEach((trade: any) => {
            // Find the display symbol for this Finnhub symbol
            const displaySymbol = Object.entries(symbolMapping).find(
              ([_, finnhubSymbol]) => finnhubSymbol === trade.s
            )?.[0];

            if (displaySymbol) {
              const price = trade.p;
              priceCache.set(displaySymbol, price);

              // Broadcast to all connected clients
              const marketData: MarketData = {
                symbol: displaySymbol,
                timestamp: trade.t || Date.now(),
                open: price * 0.9999,
                high: price * 1.0001,
                low: price * 0.9999,
                close: price,
                volume: trade.v || 0,
              };

              wss.clients.forEach((client) => {
                if (client.readyState === WebSocket.OPEN) {
                  client.send(JSON.stringify({
                    type: 'marketData',
                    data: marketData,
                  }));
                }
              });
            }
          });
        }
      } catch (error) {
        console.error('Error processing Finnhub message:', error);
      }
    });

    finnhubWs.on('error', (error: Error) => {
      console.error('Finnhub WebSocket error:', error);
    });

    finnhubWs.on('close', () => {
      console.log('Finnhub WebSocket closed. Reconnecting in 5 seconds...');
      setTimeout(connectToFinnhub, 5000);
    });
  };

  // Simulated data fallback
  const startSimulatedData = () => {
    console.log('Starting simulated market data...');
    
    const basePrices: Record<string, number> = {
      'EUR/USD': 1.0850,
      'BTC/USD': 45000,
      'GBP/USD': 1.2650,
      'ETH/USD': 2500,
      'NIFTY50': 21500,
    };

    setInterval(() => {
      Object.keys(basePrices).forEach(symbol => {
        const basePrice = basePrices[symbol];
        const volatility = symbol.includes('BTC') ? 100 : 
                          symbol.includes('ETH') ? 10 : 
                          symbol === 'NIFTY50' ? 50 : 0.0010;
        
        const price = basePrice + (Math.random() - 0.5) * volatility;
        priceCache.set(symbol, price);

        const marketData: MarketData = {
          symbol,
          timestamp: Date.now(),
          open: price * 0.9999,
          high: price * 1.0001,
          low: price * 0.9999,
          close: price,
          volume: Math.floor(Math.random() * 10000),
        };

        wss.clients.forEach((client) => {
          if (client.readyState === WebSocket.OPEN) {
            client.send(JSON.stringify({
              type: 'marketData',
              data: marketData,
            }));
          }
        });
      });
    }, 1000);
  };

  // Connect to Finnhub
  connectToFinnhub();

  wss.on('connection', (ws: WebSocket) => {
    console.log('Client connected to WebSocket');

    // Send initial connection confirmation
    ws.send(JSON.stringify({ type: 'connected', message: 'WebSocket connected' }));

    // Send cached prices immediately
    priceCache.forEach((price, symbol) => {
      const marketData: MarketData = {
        symbol,
        timestamp: Date.now(),
        open: price * 0.9999,
        high: price * 1.0001,
        low: price * 0.9999,
        close: price,
        volume: 0,
      };

      ws.send(JSON.stringify({
        type: 'marketData',
        data: marketData,
      }));
    });

    // Handle incoming messages from client
    ws.on('message', (message: string) => {
      try {
        const data = JSON.parse(message.toString());
        
        if (data.type === 'subscribe') {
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

  // Send new signals every 5-15 seconds
  setInterval(broadcastSignals, Math.random() * 10000 + 5000);

  // Cleanup on server shutdown
  process.on('SIGTERM', () => {
    if (finnhubWs) {
      finnhubWs.close();
    }
  });

  return wss;
}
