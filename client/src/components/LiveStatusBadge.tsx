import { Badge } from "@/components/ui/badge";
import { Activity } from "lucide-react";

interface LiveStatusBadgeProps {
  isLive: boolean;
  latency?: number;
}

export default function LiveStatusBadge({ isLive, latency }: LiveStatusBadgeProps) {
  return (
    <div className="flex items-center gap-2">
      <Badge 
        variant={isLive ? "default" : "secondary"}
        className="gap-1.5 font-mono text-xs"
        data-testid="badge-live-status"
      >
        <span className="relative flex h-2 w-2">
          {isLive && (
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary-foreground opacity-75"></span>
          )}
          <span className={`relative inline-flex rounded-full h-2 w-2 ${isLive ? 'bg-primary-foreground' : 'bg-muted-foreground'}`}></span>
        </span>
        {isLive ? 'LIVE' : 'OFFLINE'}
      </Badge>
      {isLive && latency !== undefined && (
        <span className="text-xs text-muted-foreground font-mono" data-testid="text-latency">
          {latency}ms
        </span>
      )}
    </div>
  );
}
