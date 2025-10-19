import { useState, useEffect } from "react";
import TopNav from "@/components/TopNav";
import TradingChart from "@/components/TradingChart";
import SignalFeed from "@/components/SignalFeed";
import MetricCard from "@/components/MetricCard";
import TimeframeSelector from "@/components/TimeframeSelector";
import IndicatorToggle from "@/components/IndicatorToggle";
import { TrendingUp, Award, Activity, CheckCircle } from "lucide-react";
import { Signal } from "@/components/SignalCard";

export default function Dashboard() {
  const [selectedSymbol, setSelectedSymbol] = useState('EUR/USD');
  const [selectedTimeframe, setSelectedTimeframe] = useState('15m');
  const [activeIndicators, setActiveIndicators] = useState(['ema', 'rsi']);
  
  const handleIndicatorToggle = (id: string) => {
    setActiveIndicators(prev => 
      prev.includes(id) 
        ? prev.filter(i => i !== id)
        : [...prev, id]
    );
  };

  // todo: remove mock functionality - generate realistic candlestick data
  const generateMockData = () => {
    return Array.from({ length: 100 }, (_, i) => {
      const basePrice = 1.0850;
      const volatility = 0.0010;
      const trend = i * 0.00001;
      const random = (Math.random() - 0.5) * volatility;
      
      const open = basePrice + trend + random;
      const close = open + (Math.random() - 0.5) * volatility;
      const high = Math.max(open, close) + Math.random() * volatility * 0.5;
      const low = Math.min(open, close) - Math.random() * volatility * 0.5;
      
      return {
        x: Date.now() - (100 - i) * 60000,
        o: open,
        h: high,
        l: low,
        c: close,
      };
    });
  };

  // todo: remove mock functionality - generate realistic trading signals
  const mockSignals: Signal[] = [
    {
      id: '1',
      type: 'ema_cross',
      direction: 'bullish',
      symbol: 'EUR/USD',
      timestamp: new Date(Date.now() - 120000).toLocaleTimeString(),
      confidence: 84,
      description: 'EMA 10 crossed above EMA 34 - Strong bullish signal',
      source: 'rule',
    },
    {
      id: '2',
      type: 'rsi',
      direction: 'bearish',
      symbol: 'BTC/USD',
      timestamp: new Date(Date.now() - 240000).toLocaleTimeString(),
      confidence: 72,
      description: 'RSI dropped below 30 (oversold zone)',
      source: 'rule',
    },
    {
      id: '3',
      type: 'ai_prediction',
      direction: 'bullish',
      symbol: 'EUR/USD',
      timestamp: new Date(Date.now() - 360000).toLocaleTimeString(),
      confidence: 91,
      description: 'AI detected high-probability uptrend continuation pattern',
      source: 'ml',
    },
    {
      id: '4',
      type: 'macd',
      direction: 'bullish',
      symbol: 'NIFTY50',
      timestamp: new Date(Date.now() - 480000).toLocaleTimeString(),
      confidence: 78,
      description: 'MACD histogram turned positive',
      source: 'rule',
    },
    {
      id: '5',
      type: 'ai_prediction',
      direction: 'bearish',
      symbol: 'GBP/USD',
      timestamp: new Date(Date.now() - 600000).toLocaleTimeString(),
      confidence: 65,
      description: 'AI model predicts short-term downtrend',
      source: 'ml',
    },
    {
      id: '6',
      type: 'rsi',
      direction: 'bullish',
      symbol: 'ETH/USD',
      timestamp: new Date(Date.now() - 720000).toLocaleTimeString(),
      confidence: 69,
      description: 'RSI bounced from oversold, potential reversal',
      source: 'rule',
    },
  ];

  const [chartData] = useState(generateMockData());

  return (
    <div className="min-h-screen bg-background">
      <TopNav 
        selectedSymbol={selectedSymbol}
        onSymbolChange={setSelectedSymbol}
      />
      
      <main className="container mx-auto p-4 md:p-6 max-w-7xl">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <MetricCard 
            label="Total Signals Today" 
            value={24} 
            icon={Activity}
            trend="up"
          />
          <MetricCard 
            label="Win Rate" 
            value="67.3%" 
            icon={Award}
            trend="up"
            subtitle="+2.1% vs yesterday"
          />
          <MetricCard 
            label="Avg Confidence" 
            value="78%" 
            icon={TrendingUp}
            trend="neutral"
          />
          <MetricCard 
            label="Model Status" 
            value="Online" 
            icon={CheckCircle}
            trend="up"
            subtitle="Latency: 120ms"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-4">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 p-4 bg-card rounded-lg border border-card-border">
              <TimeframeSelector 
                selected={selectedTimeframe}
                onSelect={setSelectedTimeframe}
              />
              <IndicatorToggle 
                activeIndicators={activeIndicators}
                onToggle={handleIndicatorToggle}
              />
            </div>
            
            <TradingChart 
              data={chartData}
              symbol={selectedSymbol}
              showEMA={activeIndicators.includes('ema')}
              showRSI={activeIndicators.includes('rsi')}
              showMACD={activeIndicators.includes('macd')}
            />
          </div>

          <div className="h-[600px] lg:h-auto">
            <SignalFeed 
              signals={mockSignals}
              onSignalClick={(signal) => console.log('Signal clicked:', signal)}
            />
          </div>
        </div>
      </main>
    </div>
  );
}
