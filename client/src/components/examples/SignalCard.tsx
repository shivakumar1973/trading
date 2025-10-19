import SignalCard from '../SignalCard';

export default function SignalCardExample() {
  const mockSignal = {
    id: '1',
    type: 'ema_cross' as const,
    direction: 'bullish' as const,
    symbol: 'EUR/USD',
    timestamp: '12:34:56',
    confidence: 84,
    description: 'EMA 10 crossed above EMA 34',
    source: 'rule' as const,
  };

  return (
    <div className="w-80">
      <SignalCard 
        signal={mockSignal} 
        onClick={() => console.log('Signal clicked')} 
      />
    </div>
  );
}
