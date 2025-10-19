import { useState, useEffect } from "react";
import TopNav from "@/components/TopNav";
import TradingChart from "@/components/TradingChart";
import SignalFeed from "@/components/SignalFeed";
import MetricCard from "@/components/MetricCard";
import TimeframeSelector from "@/components/TimeframeSelector";
import IndicatorToggle from "@/components/IndicatorToggle";
import { TrendingUp, Award, Activity, CheckCircle } from "lucide-react";
import { Signal } from "@/components/SignalCard";
import { useWebSocket } from "@/hooks/use-websocket";

export default function Dashboard() {
  const [selectedSymbol, setSelectedSymbol] = useState('EUR/USD');
  const [selectedTimeframe, setSelectedTimeframe] = useState('15m');
  const [activeIndicators, setActiveIndicators] = useState(['ema', 'rsi']);
  const [chartData, setChartData] = useState<any[]>([]);
  const [signals, setSignals] = useState<Signal[]>([]);
  const [metrics, setMetrics] = useState({
    totalSignals: 0,
    winRate: '0%',
    avgConfidence: '0%',
    status: 'Offline',
    latency: 0,
  });

  // WebSocket connection for live data
  const { isConnected, latency, subscribe, send } = useWebSocket('/api/ws');
  
  const handleIndicatorToggle = (id: string) => {
    setActiveIndicators(prev => 
      prev.includes(id) 
        ? prev.filter(i => i !== id)
        : [...prev, id]
    );
  };

  // Fetch initial historical data
  useEffect(() => {
    fetch(`/api/historical/${selectedSymbol}?timeframe=${selectedTimeframe}&limit=100`)
      .then(res => res.json())
      .then(data => setChartData(data.data))
      .catch(console.error);
  }, [selectedSymbol, selectedTimeframe]);

  // Fetch metrics
  useEffect(() => {
    const fetchMetrics = () => {
      fetch('/api/metrics')
        .then(res => res.json())
        .then(data => setMetrics(data))
        .catch(console.error);
    };

    fetchMetrics();
    const interval = setInterval(fetchMetrics, 5000);
    return () => clearInterval(interval);
  }, []);

  // Subscribe to live market data updates
  useEffect(() => {
    const unsubscribe = subscribe('marketData', (data) => {
      if (data.symbol === selectedSymbol) {
        setChartData(prev => {
          const updated = [...prev, {
            x: data.timestamp,
            o: data.open,
            h: data.high,
            l: data.low,
            c: data.close,
          }];
          // Keep only last 100 candles
          return updated.slice(-100);
        });
      }
    });

    // Subscribe to symbol
    send({ type: 'subscribe', symbol: selectedSymbol });

    return unsubscribe;
  }, [selectedSymbol, subscribe, send]);

  // Subscribe to live signals
  useEffect(() => {
    const unsubscribe = subscribe('signal', (data: Signal) => {
      setSignals(prev => [data, ...prev].slice(0, 20));
    });

    return unsubscribe;
  }, [subscribe]);

  

  return (
    <div className="min-h-screen bg-background">
      <TopNav 
        selectedSymbol={selectedSymbol}
        onSymbolChange={setSelectedSymbol}
        isLive={isConnected}
        latency={latency}
      />
      
      <main className="container mx-auto p-4 md:p-6 max-w-7xl">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <MetricCard 
            label="Total Signals Today" 
            value={metrics.totalSignals} 
            icon={Activity}
            trend="up"
          />
          <MetricCard 
            label="Win Rate" 
            value={metrics.winRate} 
            icon={Award}
            trend="up"
            subtitle="+2.1% vs yesterday"
          />
          <MetricCard 
            label="Avg Confidence" 
            value={metrics.avgConfidence} 
            icon={TrendingUp}
            trend="neutral"
          />
          <MetricCard 
            label="Model Status" 
            value={isConnected ? 'Online' : 'Offline'} 
            icon={CheckCircle}
            trend={isConnected ? "up" : "neutral"}
            subtitle={`Latency: ${latency}ms`}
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
              signals={signals}
              onSignalClick={(signal) => console.log('Signal clicked:', signal)}
            />
          </div>
        </div>
      </main>
    </div>
  );
}
