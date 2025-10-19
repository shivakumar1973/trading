import { Database } from 'firebase-admin/database';
import { TradingSignal } from './signalDetector';

export interface StoredCandle {
  symbol: string;
  timestamp: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume?: number;
}

export interface SignalPerformance {
  signalId: string;
  accuracy?: number;
  profitLoss?: number;
}

export class FirebaseStorageService {
  private db: Database;

  constructor(database: Database) {
    this.db = database;
  }

  async storeCandle(candle: StoredCandle): Promise<void> {
    const ref = this.db.ref(`candles/${candle.symbol}/${candle.timestamp}`);
    await ref.set(candle);
  }

  async storeSignal(signal: TradingSignal): Promise<void> {
    const ref = this.db.ref(`signals/${signal.symbol}/${signal.id}`);
    await ref.set({
      ...signal,
      storedAt: Date.now(),
    });
  }

  async getRecentCandles(symbol: string, limit: number = 100): Promise<StoredCandle[]> {
    const ref = this.db.ref(`candles/${symbol}`);
    const snapshot = await ref.orderByKey().limitToLast(limit).once('value');
    
    if (!snapshot.exists()) return [];
    
    const candles: StoredCandle[] = [];
    snapshot.forEach((child) => {
      candles.push(child.val());
    });
    
    return candles;
  }

  async getRecentSignals(symbol?: string, limit: number = 50): Promise<TradingSignal[]> {
    const ref = symbol 
      ? this.db.ref(`signals/${symbol}`)
      : this.db.ref('signals');
    
    const snapshot = await ref.orderByKey().limitToLast(limit).once('value');
    
    if (!snapshot.exists()) return [];
    
    const signals: TradingSignal[] = [];
    
    if (symbol) {
      snapshot.forEach((child) => {
        signals.push(child.val());
      });
    } else {
      snapshot.forEach((symbolSnapshot) => {
        symbolSnapshot.forEach((child: any) => {
          signals.push(child.val());
        });
      });
    }
    
    return signals.sort((a: any, b: any) => (b.storedAt || 0) - (a.storedAt || 0));
  }

  async updateMetrics(metrics: {
    totalSignals: number;
    winRate: number;
    avgConfidence: number;
  }): Promise<void> {
    const ref = this.db.ref('metrics/current');
    await ref.set({
      ...metrics,
      updatedAt: Date.now(),
    });
  }

  async getMetrics(): Promise<any> {
    const ref = this.db.ref('metrics/current');
    const snapshot = await ref.once('value');
    return snapshot.val() || {
      totalSignals: 0,
      winRate: 0,
      avgConfidence: 0,
    };
  }
}
