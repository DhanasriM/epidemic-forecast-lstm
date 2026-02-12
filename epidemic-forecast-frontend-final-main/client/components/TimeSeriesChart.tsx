import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { HistoryPoint, PredictionPoint } from "@shared/api";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

interface TimeSeriesChartProps {
  history: HistoryPoint[];
  predictions: PredictionPoint[];
}

export function TimeSeriesChart({ predictions }: TimeSeriesChartProps) {
  // Create chart data from predicted values only
  const chartData = predictions.map((p) => ({
    date: p.date,
    "Predicted Cases": p.predicted_count,
  }));

  return (
    <Card id="chart" className="border-0 shadow-lg">
      <CardHeader>
        <CardTitle>Predicted Cases</CardTitle>
        <CardDescription>
          Forecasted case counts for the selected date range
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="h-96 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={chartData}
              margin={{ top: 5, right: 30, left: 0, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis
                dataKey="date"
                tick={{ fontSize: 12 }}
                angle={-45}
                textAnchor="end"
                height={80}
              />
              <YAxis
                tick={{ fontSize: 12 }}
                label={{
                  value: "Case Count",
                  angle: -90,
                  position: "insideLeft",
                }}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#f8fafc",
                  border: "1px solid #e2e8f0",
                  borderRadius: "0.5rem",
                }}
                labelStyle={{ color: "#0f172a" }}
                formatter={(value: number) => value.toFixed(0)}
                labelFormatter={(label) => `Date: ${label}`}
              />
              <Legend />
              <Line
                type="monotone"
                dataKey="Predicted Cases"
                stroke="#f97316"
                strokeWidth={2}
                dot={false}
                isAnimationActive={true}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
