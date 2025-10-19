import { IndicatorValues } from './indicators';

interface PredictionInput {
  symbol: string;
  indicators: IndicatorValues;
  recentPrices: number[];
}

interface Prediction {
  id: string;
  type: 'ai_prediction';
  direction: 'bullish' | 'bearish' | 'neutral';
  symbol: string;
  timestamp: string;
  confidence: number;
  description: string;
  source: 'ml';
  features?: {
    momentum: number;
    trend: number;
    volatility: number;
  };
}

/**
 * Simple heuristic-based AI prediction
 * In production, this would call a trained ML model (LSTM, CNN, etc.)
 * For now, we use multiple indicator consensus with weighted scoring
 */
export function generateAIPrediction(input: PredictionInput): Prediction | null {
  const { symbol, indicators, recentPrices } = input;
  
  if (recentPrices.length < 5) return null;
  
  // Feature engineering
  const momentum = calculateMomentum(recentPrices);
  const trend = calculateTrend(indicators);
  const volatility = calculateVolatility(recentPrices);
  
  // Weighted scoring system (simulating ML model output)
  let bullishScore = 0;
  let bearishScore = 0;
  
  // EMA analysis (weight: 30%)
  if (indicators.ema10 && indicators.ema34) {
    const emaSpread = (indicators.ema10 - indicators.ema34) / indicators.ema34 * 100;
    if (emaSpread > 0.1) bullishScore += 30;
    else if (emaSpread < -0.1) bearishScore += 30;
  }
  
  // RSI analysis (weight: 25%)
  if (indicators.rsi14) {
    if (indicators.rsi14 < 40) bullishScore += 25;
    else if (indicators.rsi14 > 60) bearishScore += 25;
    else if (indicators.rsi14 >= 40 && indicators.rsi14 <= 60) {
      bullishScore += 12.5;
      bearishScore += 12.5;
    }
  }
  
  // MACD analysis (weight: 20%)
  if (indicators.macd) {
    if (indicators.macd.histogram > 0) bullishScore += 20;
    else if (indicators.macd.histogram < 0) bearishScore += 20;
  }
  
  // Momentum analysis (weight: 15%)
  if (momentum > 0.2) bullishScore += 15;
  else if (momentum < -0.2) bearishScore += 15;
  
  // Trend strength (weight: 10%)
  bullishScore += trend > 0 ? 10 : 0;
  bearishScore += trend < 0 ? 10 : 0;
  
  // Determine direction and confidence
  const totalScore = bullishScore + bearishScore;
  const confidence = Math.max(bullishScore, bearishScore);
  
  // Only generate prediction if confidence is meaningful (> 55%)
  if (confidence < 55) return null;
  
  const direction: 'bullish' | 'bearish' | 'neutral' = 
    bullishScore > bearishScore ? 'bullish' : 
    bearishScore > bullishScore ? 'bearish' : 
    'neutral';
  
  if (direction === 'neutral') return null;
  
  const description = direction === 'bullish'
    ? `AI model predicts uptrend continuation with ${confidence.toFixed(0)}% confidence`
    : `AI model predicts downtrend continuation with ${confidence.toFixed(0)}% confidence`;
  
  return {
    id: `${Date.now()}-ai`,
    type: 'ai_prediction',
    direction,
    symbol,
    timestamp: new Date().toLocaleTimeString(),
    confidence: Math.round(confidence),
    description,
    source: 'ml',
    features: {
      momentum,
      trend,
      volatility,
    },
  };
}

function calculateMomentum(prices: number[]): number {
  if (prices.length < 2) return 0;
  const recent = prices.slice(-5);
  return (recent[recent.length - 1] - recent[0]) / recent[0];
}

function calculateTrend(indicators: IndicatorValues): number {
  if (!indicators.ema10 || !indicators.ema34) return 0;
  return indicators.ema10 - indicators.ema34;
}

function calculateVolatility(prices: number[]): number {
  if (prices.length < 2) return 0;
  const returns = [];
  for (let i = 1; i < prices.length; i++) {
    returns.push((prices[i] - prices[i - 1]) / prices[i - 1]);
  }
  const mean = returns.reduce((a, b) => a + b, 0) / returns.length;
  const variance = returns.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / returns.length;
  return Math.sqrt(variance);
}
