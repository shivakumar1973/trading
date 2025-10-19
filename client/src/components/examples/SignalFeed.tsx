import SignalFeed from '../SignalFeed';
import { Signal } from '../SignalCard';

export default function SignalFeedExample() {
  const mockSignals: Signal[] = [
    {
      id: '1',
      type: 'ema_cross',
      direction: 'bullish',
      symbol: 'EUR/USD',
      timestamp: '12:34:56',
      confidence: 84,
      description: 'EMA 10 crossed above EMA 34',
      source: 'rule',
    },
    {
      id: '2',
      type: 'rsi',
      direction: 'bearish',
      symbol: 'BTC/USD',
      timestamp: '12:32:10',
      confidence: 72,
      description: 'RSI dropped below 30 (oversold)',
      source: 'rule',
    },
    {
      id: '3',
      type: 'ai_prediction',
      direction: 'bullish',
      symbol: 'NIFTY50',
      timestamp: '12:30:45',
      confidence: 91,
      description: 'High-probability uptrend continuation',
      source: 'ml',
    },
  ];

  return (
    <div className="h-96 w-96">
      <SignalFeed 
        signals={mockSignals} 
        onSignalClick={(s) => console.log('Clicked:', s.symbol)} 
      />
    </div>
  );
}
