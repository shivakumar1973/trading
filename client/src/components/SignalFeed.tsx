import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import SignalCard, { Signal } from "./SignalCard";
import { Filter } from "lucide-react";
import { useState } from "react";

interface SignalFeedProps {
  signals: Signal[];
  onSignalClick?: (signal: Signal) => void;
}

type FilterType = 'all' | 'ema_cross' | 'rsi' | 'macd' | 'ai_prediction';

export default function SignalFeed({ signals, onSignalClick }: SignalFeedProps) {
  const [filter, setFilter] = useState<FilterType>('all');
  
  const filteredSignals = filter === 'all' 
    ? signals 
    : signals.filter(s => s.type === filter);

  return (
    <Card className="flex flex-col h-full" data-testid="container-signal-feed">
      <div className="p-4 border-b border-border">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-semibold">Live Signals</h2>
          <Badge variant="secondary" className="font-mono" data-testid="badge-signal-count">
            {filteredSignals.length}
          </Badge>
        </div>
        
        <div className="flex flex-wrap gap-1.5">
          {(['all', 'ema_cross', 'rsi', 'macd', 'ai_prediction'] as FilterType[]).map((f) => (
            <Button
              key={f}
              size="sm"
              variant={filter === f ? "default" : "ghost"}
              onClick={() => setFilter(f)}
              className="text-xs h-7"
              data-testid={`button-filter-${f}`}
            >
              {f === 'all' ? 'All' : f.replace('_', ' ').toUpperCase()}
            </Button>
          ))}
        </div>
      </div>
      
      <div className="flex-1 overflow-y-auto p-4 space-y-3" data-testid="container-signal-list">
        {filteredSignals.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <Filter className="h-12 w-12 mx-auto mb-2 opacity-50" />
            <p className="text-sm">No signals matching filter</p>
          </div>
        ) : (
          filteredSignals.map((signal) => (
            <SignalCard 
              key={signal.id} 
              signal={signal}
              onClick={() => onSignalClick?.(signal)}
            />
          ))
        )}
      </div>
    </Card>
  );
}
