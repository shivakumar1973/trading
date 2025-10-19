import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import ConfidenceBar from "./ConfidenceBar";
import { TrendingUp, TrendingDown, Activity } from "lucide-react";

export interface Signal {
  id: string;
  type: 'ema_cross' | 'rsi' | 'macd' | 'ai_prediction';
  direction: 'bullish' | 'bearish' | 'neutral';
  symbol: string;
  timestamp: string;
  confidence: number;
  description: string;
  source: 'rule' | 'ml';
}

interface SignalCardProps {
  signal: Signal;
  onClick?: () => void;
}

const SIGNAL_CONFIG = {
  ema_cross: { label: 'EMA Cross', color: 'text-cyan-400' },
  rsi: { label: 'RSI', color: 'text-orange-400' },
  macd: { label: 'MACD', color: 'text-green-400' },
  ai_prediction: { label: 'AI Prediction', color: 'text-primary' },
};

export default function SignalCard({ signal, onClick }: SignalCardProps) {
  const borderColor = signal.direction === 'bullish' ? 'border-l-green-500' : 
                       signal.direction === 'bearish' ? 'border-l-red-500' : 
                       'border-l-amber-500';
  
  const DirectionIcon = signal.direction === 'bullish' ? TrendingUp : 
                         signal.direction === 'bearish' ? TrendingDown : 
                         Activity;

  return (
    <Card 
      className={`p-3 border-l-4 ${borderColor} hover-elevate cursor-pointer`}
      onClick={onClick}
      data-testid={`card-signal-${signal.id}`}
    >
      <div className="space-y-2">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2 flex-1 min-w-0">
            <DirectionIcon className={`h-4 w-4 flex-shrink-0 ${
              signal.direction === 'bullish' ? 'text-green-500' : 
              signal.direction === 'bearish' ? 'text-red-500' : 
              'text-amber-500'
            }`} />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold truncate" data-testid="text-signal-symbol">
                {signal.symbol}
              </p>
              <p className="text-xs text-muted-foreground font-mono" data-testid="text-signal-timestamp">
                {signal.timestamp}
              </p>
            </div>
          </div>
          <Badge 
            variant="secondary" 
            className={`text-xs ${SIGNAL_CONFIG[signal.type].color}`}
            data-testid="badge-signal-type"
          >
            {SIGNAL_CONFIG[signal.type].label}
          </Badge>
        </div>
        
        <p className="text-xs text-muted-foreground" data-testid="text-signal-description">
          {signal.description}
        </p>
        
        <ConfidenceBar value={signal.confidence} label="Confidence" />
        
        <div className="flex items-center justify-between pt-1">
          <Badge variant="outline" className="text-xs" data-testid="badge-signal-source">
            {signal.source === 'ml' ? 'AI Model' : 'Rule-Based'}
          </Badge>
        </div>
      </div>
    </Card>
  );
}
