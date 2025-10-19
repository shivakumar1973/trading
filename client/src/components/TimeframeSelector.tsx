import { Button } from "@/components/ui/button";

interface TimeframeSelectorProps {
  selected: string;
  onSelect: (timeframe: string) => void;
}

const TIMEFRAMES = ['1m', '5m', '15m', '1h', '4h', '1D'];

export default function TimeframeSelector({ selected, onSelect }: TimeframeSelectorProps) {
  return (
    <div className="flex gap-1" data-testid="container-timeframe-selector">
      {TIMEFRAMES.map((tf) => (
        <Button
          key={tf}
          size="sm"
          variant={selected === tf ? "default" : "ghost"}
          onClick={() => onSelect(tf)}
          className="font-mono text-xs min-w-12"
          data-testid={`button-timeframe-${tf}`}
        >
          {tf}
        </Button>
      ))}
    </div>
  );
}
