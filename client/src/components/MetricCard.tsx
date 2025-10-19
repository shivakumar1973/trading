import { Card } from "@/components/ui/card";
import { LucideIcon } from "lucide-react";

interface MetricCardProps {
  label: string;
  value: string | number;
  icon: LucideIcon;
  trend?: 'up' | 'down' | 'neutral';
  subtitle?: string;
}

export default function MetricCard({ label, value, icon: Icon, trend, subtitle }: MetricCardProps) {
  const borderColor = trend === 'up' ? 'border-l-green-500' : 
                       trend === 'down' ? 'border-l-red-500' : 
                       'border-l-primary';
  
  return (
    <Card className={`p-4 border-l-4 ${borderColor}`} data-testid={`card-metric-${label.toLowerCase().replace(/\s+/g, '-')}`}>
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-xs text-muted-foreground mb-1" data-testid="text-metric-label">{label}</p>
          <p className="text-2xl font-bold font-mono" data-testid="text-metric-value">{value}</p>
          {subtitle && (
            <p className="text-xs text-muted-foreground mt-1" data-testid="text-metric-subtitle">{subtitle}</p>
          )}
        </div>
        <Icon className="h-5 w-5 text-muted-foreground" />
      </div>
    </Card>
  );
}
