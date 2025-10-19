import { Button } from "@/components/ui/button";
import { TrendingUp, Activity, BarChart3 } from "lucide-react";

interface Indicator {
  id: string;
  label: string;
  icon: React.ReactNode;
  color: string;
}

interface IndicatorToggleProps {
  activeIndicators: string[];
  onToggle: (id: string) => void;
}

const INDICATORS: Indicator[] = [
  { id: 'ema', label: 'EMA 10/34', icon: <TrendingUp className="h-3.5 w-3.5" />, color: 'text-cyan-400' },
  { id: 'rsi', label: 'RSI', icon: <Activity className="h-3.5 w-3.5" />, color: 'text-orange-400' },
  { id: 'macd', label: 'MACD', icon: <BarChart3 className="h-3.5 w-3.5" />, color: 'text-green-400' },
];

export default function IndicatorToggle({ activeIndicators, onToggle }: IndicatorToggleProps) {
  return (
    <div className="flex gap-2" data-testid="container-indicator-toggle">
      {INDICATORS.map((indicator) => {
        const isActive = activeIndicators.includes(indicator.id);
        return (
          <Button
            key={indicator.id}
            size="sm"
            variant={isActive ? "secondary" : "ghost"}
            onClick={() => onToggle(indicator.id)}
            className={`gap-1.5 ${isActive ? indicator.color : ''}`}
            data-testid={`button-indicator-${indicator.id}`}
          >
            {indicator.icon}
            <span className="text-xs">{indicator.label}</span>
          </Button>
        );
      })}
    </div>
  );
}
