import MetricCard from '../MetricCard';
import { TrendingUp, Award, Activity, CheckCircle } from 'lucide-react';

export default function MetricCardExample() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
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
  );
}
