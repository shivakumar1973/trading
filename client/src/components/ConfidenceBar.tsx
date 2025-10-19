import { Progress } from "@/components/ui/progress";

interface ConfidenceBarProps {
  value: number;
  label?: string;
  showPercentage?: boolean;
}

export default function ConfidenceBar({ value, label, showPercentage = true }: ConfidenceBarProps) {
  const getColor = (val: number) => {
    if (val >= 75) return 'bg-green-500';
    if (val >= 50) return 'bg-primary';
    return 'bg-orange-500';
  };

  return (
    <div className="space-y-1" data-testid="container-confidence-bar">
      {label && (
        <div className="flex justify-between items-center">
          <span className="text-xs text-muted-foreground">{label}</span>
          {showPercentage && (
            <span className="text-xs font-mono font-semibold" data-testid="text-confidence-value">
              {value}%
            </span>
          )}
        </div>
      )}
      <div className="relative w-full h-2 bg-secondary rounded-full overflow-hidden">
        <div 
          className={`h-full ${getColor(value)} transition-all duration-300`}
          style={{ width: `${value}%` }}
          data-testid="bar-confidence"
        />
      </div>
    </div>
  );
}
