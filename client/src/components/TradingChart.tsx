import { Card } from "@/components/ui/card";
import { useEffect, useRef, useState } from "react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  TimeScale,
  Tooltip,
  Legend,
  ChartOptions,
} from 'chart.js';
import { CandlestickController, CandlestickElement } from 'chartjs-chart-financial';
import { Chart } from 'react-chartjs-2';
import 'chartjs-adapter-date-fns';

ChartJS.register(
  CategoryScale,
  LinearScale,
  TimeScale,
  CandlestickController,
  CandlestickElement,
  Tooltip,
  Legend
);

interface CandleData {
  x: number;
  o: number;
  h: number;
  l: number;
  c: number;
}

interface TradingChartProps {
  data: CandleData[];
  symbol: string;
  showEMA?: boolean;
  showRSI?: boolean;
  showMACD?: boolean;
}

export default function TradingChart({ 
  data, 
  symbol, 
  showEMA = true,
  showRSI = false,
  showMACD = false 
}: TradingChartProps) {
  const options: ChartOptions<'candlestick'> = {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      x: {
        type: 'time',
        time: {
          unit: 'minute',
        },
        grid: {
          color: 'hsl(220, 15%, 18%)',
          lineWidth: 0.5,
        },
        ticks: {
          color: 'hsl(220, 10%, 65%)',
          font: {
            family: 'JetBrains Mono, monospace',
            size: 10,
          },
        },
      },
      y: {
        position: 'right',
        grid: {
          color: 'hsl(220, 15%, 18%)',
          lineWidth: 0.5,
        },
        ticks: {
          color: 'hsl(220, 10%, 65%)',
          font: {
            family: 'JetBrains Mono, monospace',
            size: 10,
          },
        },
      },
    },
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        enabled: true,
        backgroundColor: 'hsl(220, 15%, 12%)',
        titleColor: 'hsl(0, 0%, 95%)',
        bodyColor: 'hsl(220, 10%, 65%)',
        borderColor: 'hsl(220, 15%, 20%)',
        borderWidth: 1,
        padding: 12,
        bodyFont: {
          family: 'JetBrains Mono, monospace',
          size: 11,
        },
        titleFont: {
          family: 'JetBrains Mono, monospace',
          size: 12,
          weight: 'bold',
        },
        callbacks: {
          label: (context: any) => {
            const point = context.raw;
            return [
              `Open: ${point.o.toFixed(5)}`,
              `High: ${point.h.toFixed(5)}`,
              `Low: ${point.l.toFixed(5)}`,
              `Close: ${point.c.toFixed(5)}`,
            ];
          },
        },
      },
    },
  };

  const chartData = {
    datasets: [
      {
        label: symbol,
        data: data,
        borderColor: 'hsl(145, 70%, 55%)',
        backgroundColor: (context: any) => {
          const data = context.raw;
          return data && data.c >= data.o
            ? 'hsl(145, 70%, 45%)'
            : 'hsl(0, 75%, 50%)';
        },
        borderWidth: 1,
      },
    ],
  };

  return (
    <Card className="p-4" data-testid="container-trading-chart">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-xl font-bold font-mono" data-testid="text-chart-symbol">{symbol}</h2>
          <p className="text-xs text-muted-foreground">Live Candlestick Chart</p>
        </div>
        <div className="flex gap-2 text-xs">
          {showEMA && (
            <div className="flex items-center gap-1">
              <div className="w-3 h-0.5 bg-cyan-400"></div>
              <span className="text-muted-foreground">EMA 10/34</span>
            </div>
          )}
          {showRSI && (
            <div className="flex items-center gap-1">
              <div className="w-3 h-0.5 bg-orange-400"></div>
              <span className="text-muted-foreground">RSI</span>
            </div>
          )}
          {showMACD && (
            <div className="flex items-center gap-1">
              <div className="w-3 h-0.5 bg-green-400"></div>
              <span className="text-muted-foreground">MACD</span>
            </div>
          )}
        </div>
      </div>
      <div className="h-96" data-testid="canvas-chart">
        <Chart type="candlestick" data={chartData} options={options} />
      </div>
    </Card>
  );
}
