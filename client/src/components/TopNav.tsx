import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import LiveStatusBadge from "./LiveStatusBadge";
import { Settings, Moon, Sun } from "lucide-react";
import { useState, useEffect } from "react";

interface TopNavProps {
  selectedSymbol: string;
  onSymbolChange: (symbol: string) => void;
}

const SYMBOLS = ['EUR/USD', 'BTC/USD', 'NIFTY50', 'GBP/USD', 'ETH/USD'];

export default function TopNav({
  selectedSymbol,
  onSymbolChange,
  isLive = false,
  latency = 0,
}: TopNavProps & { isLive?: boolean; latency?: number }) {
  const [isDark, setIsDark] = useState(true);

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [isDark]);

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background" data-testid="container-top-nav">
      <div className="flex items-center justify-between h-16 px-6">
        <div className="flex items-center gap-6">
          <h1 className="text-lg font-bold flex items-center gap-2" data-testid="text-app-title">
            <div className="h-8 w-8 rounded bg-primary flex items-center justify-center">
              <span className="text-primary-foreground font-bold text-sm">AI</span>
            </div>
            <span className="hidden sm:inline">Trading Visualizer</span>
          </h1>

          <Select value={selectedSymbol} onValueChange={onSymbolChange}>
            <SelectTrigger className="w-36 font-mono" data-testid="select-symbol">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {SYMBOLS.map((symbol) => (
                <SelectItem key={symbol} value={symbol}>
                  {symbol}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex items-center gap-4">
          <LiveStatusBadge isLive={isLive} latency={latency} />

          <Button
            size="icon"
            variant="ghost"
            onClick={() => setIsDark(!isDark)}
            data-testid="button-theme-toggle"
          >
            {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </Button>

          <Button
            size="icon"
            variant="ghost"
            data-testid="button-settings"
          >
            <Settings className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </header>
  );
}