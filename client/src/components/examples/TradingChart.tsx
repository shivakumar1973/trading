import TradingChart from '../TradingChart';

export default function TradingChartExample() {
  const mockData = Array.from({ length: 50 }, (_, i) => {
    const basePrice = 1.0850;
    const volatility = 0.0010;
    const trend = i * 0.00001;
    const random = (Math.random() - 0.5) * volatility;
    
    const open = basePrice + trend + random;
    const close = open + (Math.random() - 0.5) * volatility;
    const high = Math.max(open, close) + Math.random() * volatility * 0.5;
    const low = Math.min(open, close) - Math.random() * volatility * 0.5;
    
    return {
      x: Date.now() - (50 - i) * 60000,
      o: open,
      h: high,
      l: low,
      c: close,
    };
  });

  return (
    <div className="w-full">
      <TradingChart 
        data={mockData} 
        symbol="EUR/USD" 
        showEMA={true}
        showRSI={false}
        showMACD={false}
      />
    </div>
  );
}
