import { Server as HTTPServer } from "http";
import { WebSocketServer, WebSocket } from "ws";
import { initializeFirebase, getFirebaseDatabase } from './firebase';
import { FirebaseStorageService, StoredCandle } from './services/firebaseStorage';
import { calculateIndicators } from './services/indicators';
import { detectSignals, TradingSignal } from './services/signalDetector';
import { generateAIPrediction } from './services/aiPredictor';

interface MarketData {
  symbol: string;
  timestamp: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume?: number;
}

export function setupWebSocket(server: HTTPServer) {
  const wss = new WebSocketServer({ server, path: '/api/ws' });
  const FINNHUB_API_KEY = 'd3q8079r01qgab53iu50d3q8079r01qgab53iu5g';

  // Initialize Firebase
  const firebaseDb = initializeFirebase();
  const firebaseStorage = firebaseDb ? new FirebaseStorageService(firebaseDb) : null;

  // Finnhub WebSocket connection
  let finnhubWs: WebSocket | null = null;
  const priceCache = new Map<string, number>();
  
  // Store candle history for each symbol (in memory)
  const candleHistory = new Map<string, StoredCandle[]>();
  
  // Initialize candle history for each symbol
  const SYMBOLS = ['EUR/USD', 'BTC/USD', 'GBP/USD', 'ETH/USD', 'NIFTY50'];
  SYMBOLS.forEach(symbol => candleHistory.set(symbol, []));

  // Symbol mapping for Finnhub API
  const symbolMapping: Record<string, string> = {
    'EUR/USD': 'OANDA:EUR_USD',
    'BTC/USD': 'BINANCE:BTCUSDT',
    'GBP/USD': 'OANDA:GBP_USD',
    'ETH/USD': 'BINANCE:ETHUSDT',
    'NIFTY50': 'NSE:NIFTY_50_IND'
  };

  // Process market data and detect signals
  const processMarketData = async (marketData: MarketData) => {
    const candle: StoredCandle = {
      symbol: marketData.symbol,
      timestamp: marketData.timestamp,
      open: marketData.open,
      high: marketData.high,
      low: marketData.low,
      close: marketData.close,
      volume: marketData.volume,
    };

    // Store in Firebase if available
    if (firebaseStorage) {
      try {
        await firebaseStorage.storeCandle(candle);
      } catch (error) {
        console.error('Error storing candle to Firebase:', error);
      }
    }

    // Update in-memory candle history
    const history = candleHistory.get(marketData.symbol) || [];
    history.push(candle);
    
    // Keep last 100 candles
    if (history.length > 100) {
      history.shift();
    }
    candleHistory.set(marketData.symbol, history);

    // Calculate indicators if we have enough data
    if (history.length >= 34) {
      const currentIndicators = calculateIndicators(history);
      const previousIndicators = history.length >= 35 
        ? calculateIndicators(history.slice(0, -1))
        : currentIndicators;

      // Detect rule-based signals
      const signals = detectSignals({
        symbol: marketData.symbol,
        currentIndicators,
        previousIndicators,
      });

      // Broadcast and store signals
      for (const signal of signals) {
        broadcastSignal(signal);
        
        if (firebaseStorage) {
          try {
            await firebaseStorage.storeSignal(signal);
          } catch (error) {
            console.error('Error storing signal to Firebase:', error);
          }
        }
      }
    }
  };

  // Generate AI predictions periodically
  const generateAIPredictions = async () => {
    for (const symbol of SYMBOLS) {
      const history = candleHistory.get(symbol) || [];
      
      if (history.length >= 50) {
        const indicators = calculateIndicators(history);
        const recentPrices = history.slice(-50).map(c => c.close);
        
        const prediction = generateAIPrediction({
          symbol,
          indicators,
          recentPrices,
        });

        if (prediction) {
          broadcastSignal(prediction);
          
          if (firebaseStorage) {
            try {
              await firebaseStorage.storeSignal(prediction);
            } catch (error) {
              console.error('Error storing AI prediction to Firebase:', error);
            }
          }
        }
      }
    }
  };

  // Broadcast signal to all connected clients
  const broadcastSignal = (signal: TradingSignal) => {
    wss.clients.forEach((client) => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(JSON.stringify({
          type: 'signal',
          data: signal,
        }));
      }
    });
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

              // Create market data
              const marketData: MarketData = {
                symbol: displaySymbol,
                timestamp: trade.t || Date.now(),
                open: price * 0.9999,
                high: price * 1.0001,
                low: price * 0.9999,
                close: price,
                volume: trade.v || 0,
              };

              // Process for signals
              processMarketData(marketData);

              // Broadcast to all connected clients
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
        basePrices[symbol] = price; // Update base price for trending behavior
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

        // Process for signals
        processMarketData(marketData);

        // Broadcast to clients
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

  // Generate AI predictions every 30 seconds
  setInterval(generateAIPredictions, 30000);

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

  // Cleanup on server shutdown
  process.on('SIGTERM', () => {
    if (finnhubWs) {
      finnhubWs.close();
    }
  });

  return wss;
}
