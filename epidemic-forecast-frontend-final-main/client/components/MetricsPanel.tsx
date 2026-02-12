import { Card, CardContent } from "@/components/ui/card";
import { PredictionMetrics } from "@shared/api";

import { PredictionPoint } from "@shared/api";

interface MetricsPanelProps {
  predictions: PredictionPoint[];
  horizonDays: number;
}


export function MetricsPanel({ predictions, horizonDays }: MetricsPanelProps) {
  const avgForecast =
  predictions.reduce((sum, p) => sum + p.predicted_count, 0) /
  predictions.length;

const firstValue = predictions[0]?.predicted_count;
const lastValue = predictions[predictions.length - 1]?.predicted_count;

let trendLabel = "Stable ➖";
let trendColor = "text-slate-600";

if (lastValue > firstValue) {
  trendLabel = "Increasing 📈";
  trendColor = "text-green-600";
} else if (lastValue < firstValue) {
  trendLabel = "Decreasing 📉";
  trendColor = "text-red-600";
}

  return (
    <Card className="border-0 shadow-lg">
      <CardContent className="pt-6">
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
          {/* Average Forecast */}
  <div className="rounded-lg bg-gradient-to-br from-blue-50 to-blue-100 p-4">
    <p className="text-sm font-medium text-slate-700">
      Average Forecast Value
    </p>
    <p className="mt-2 text-3xl font-bold text-blue-600">
      {avgForecast.toFixed(1)}
    </p>
    <p className="mt-1 text-xs text-slate-600">
      Mean of predicted case counts
    </p>
  </div>

           {/* Trend */}
  <div className="rounded-lg bg-gradient-to-br from-green-50 to-green-100 p-4">
    <p className="text-sm font-medium text-slate-700">
      Predicted Trend
    </p>
    <p className={`mt-2 text-3xl font-bold ${trendColor}`}>
      {trendLabel}
    </p>
    <p className="mt-1 text-xs text-slate-600">
      Based on first vs last prediction
    </p>
  </div>


          {/* Forecast Horizon */}
  <div className="rounded-lg bg-gradient-to-br from-purple-50 to-purple-100 p-4">
    <p className="text-sm font-medium text-slate-700">
      Forecast Horizon
    </p>
    <p className="mt-2 text-3xl font-bold text-purple-600">
      {horizonDays}
    </p>
    <p className="mt-1 text-xs text-slate-600">days</p>
  </div>
</div>
      </CardContent>
    </Card>
  );
}
