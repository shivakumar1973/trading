import { IndicatorValues } from './indicators';

export interface TradingSignal {
  id: string;
  type: 'ema_cross' | 'rsi' | 'macd' | 'ai_prediction';
  direction: 'bullish' | 'bearish' | 'neutral';
  symbol: string;
  timestamp: string;
  confidence: number;
  description: string;
  source: 'rule' | 'ml';
}

interface CandleWindow {
  symbol: string;
  currentIndicators: IndicatorValues;
  previousIndicators: IndicatorValues;
}

/**
 * Detect EMA crossover signals
 */
function detectEMACrossover(data: CandleWindow): TradingSignal | null {
  const { symbol, currentIndicators: curr, previousIndicators: prev } = data;
  
  if (!curr.ema10 || !curr.ema34 || !prev.ema10 || !prev.ema34) {
    return null;
  }
  
  // Bullish crossover: EMA10 crosses above EMA34
  if (prev.ema10 <= prev.ema34 && curr.ema10 > curr.ema34) {
    const distance = Math.abs(curr.ema10 - curr.ema34);
    const avgPrice = (curr.ema10 + curr.ema34) / 2;
    const confidence = Math.min(95, 70 + (distance / avgPrice) * 10000);
    
    return {
      id: `${Date.now()}-ema-cross`,
      type: 'ema_cross',
      direction: 'bullish',
      symbol,
      timestamp: new Date().toLocaleTimeString(),
      confidence: Math.round(confidence),
      description: 'EMA 10 crossed above EMA 34 - Strong bullish signal',
      source: 'rule',
    };
  }
  
  // Bearish crossover: EMA10 crosses below EMA34
  if (prev.ema10 >= prev.ema34 && curr.ema10 < curr.ema34) {
    const distance = Math.abs(curr.ema10 - curr.ema34);
    const avgPrice = (curr.ema10 + curr.ema34) / 2;
    const confidence = Math.min(95, 70 + (distance / avgPrice) * 10000);
    
    return {
      id: `${Date.now()}-ema-cross`,
      type: 'ema_cross',
      direction: 'bearish',
      symbol,
      timestamp: new Date().toLocaleTimeString(),
      confidence: Math.round(confidence),
      description: 'EMA 10 crossed below EMA 34 - Strong bearish signal',
      source: 'rule',
    };
  }
  
  return null;
}

/**
 * Detect RSI overbought/oversold signals
 */
function detectRSISignal(data: CandleWindow): TradingSignal | null {
  const { symbol, currentIndicators: curr, previousIndicators: prev } = data;
  
  if (!curr.rsi14 || !prev.rsi14) {
    return null;
  }
  
  // Oversold bounce: RSI was below 30, now above
  if (prev.rsi14 < 30 && curr.rsi14 >= 30) {
    const confidence = Math.min(95, 60 + (30 - prev.rsi14));
    
    return {
      id: `${Date.now()}-rsi`,
      type: 'rsi',
      direction: 'bullish',
      symbol,
      timestamp: new Date().toLocaleTimeString(),
      confidence: Math.round(confidence),
      description: `RSI bounced from oversold (${prev.rsi14.toFixed(1)}) - Potential reversal`,
      source: 'rule',
    };
  }
  
  // Overbought drop: RSI was above 70, now below
  if (prev.rsi14 > 70 && curr.rsi14 <= 70) {
    const confidence = Math.min(95, 60 + (prev.rsi14 - 70));
    
    return {
      id: `${Date.now()}-rsi`,
      type: 'rsi',
      direction: 'bearish',
      symbol,
      timestamp: new Date().toLocaleTimeString(),
      confidence: Math.round(confidence),
      description: `RSI dropped from overbought (${prev.rsi14.toFixed(1)}) - Potential reversal`,
      source: 'rule',
    };
  }
  
  return null;
}

/**
 * Detect MACD signals
 */
function detectMACDSignal(data: CandleWindow): TradingSignal | null {
  const { symbol, currentIndicators: curr, previousIndicators: prev } = data;
  
  if (!curr.macd || !prev.macd) {
    return null;
  }
  
  // Bullish: MACD crosses above signal line
  if (prev.macd.histogram <= 0 && curr.macd.histogram > 0) {
    const confidence = Math.min(95, 65 + Math.abs(curr.macd.histogram) * 2);
    
    return {
      id: `${Date.now()}-macd`,
      type: 'macd',
      direction: 'bullish',
      symbol,
      timestamp: new Date().toLocaleTimeString(),
      confidence: Math.round(confidence),
      description: 'MACD crossed above signal line - Bullish momentum',
      source: 'rule',
    };
  }
  
  // Bearish: MACD crosses below signal line
  if (prev.macd.histogram >= 0 && curr.macd.histogram < 0) {
    const confidence = Math.min(95, 65 + Math.abs(curr.macd.histogram) * 2);
    
    return {
      id: `${Date.now()}-macd`,
      type: 'macd',
      direction: 'bearish',
      symbol,
      timestamp: new Date().toLocaleTimeString(),
      confidence: Math.round(confidence),
      description: 'MACD crossed below signal line - Bearish momentum',
      source: 'rule',
    };
  }
  
  return null;
}

/**
 * Detect all trading signals from indicator data
 */
export function detectSignals(data: CandleWindow): TradingSignal[] {
  const signals: TradingSignal[] = [];
  
  const emaSignal = detectEMACrossover(data);
  if (emaSignal) signals.push(emaSignal);
  
  const rsiSignal = detectRSISignal(data);
  if (rsiSignal) signals.push(rsiSignal);
  
  const macdSignal = detectMACDSignal(data);
  if (macdSignal) signals.push(macdSignal);
  
  return signals;
}
