"use client";

import {
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from "recharts";
import { Card, CardHeader } from "@/components/ui/Card";

interface FatigueScatterPlotProps {
  data: { fatigueScore: number; qualityRating: number }[];
}

const RATING_LABELS: Record<number, string> = {
  1: "Incident",
  2: "Off Day",
  3: "Normal",
  4: "Excellent",
};

export function FatigueScatterPlot({ data }: FatigueScatterPlotProps) {
  return (
    <Card>
      <CardHeader
        title="Fatigue vs Flight Quality"
        subtitle="90-day outcome analysis"
      />

      {data.length === 0 ? (
        <div className="h-64 flex items-center justify-center text-ps-text-secondary text-sm">
          No debrief data available yet
        </div>
      ) : (
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <ScatterChart margin={{ top: 10, right: 20, left: -10, bottom: 10 }}>
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="rgba(255,255,255,0.06)"
              />
              <XAxis
                dataKey="fatigueScore"
                type="number"
                domain={[0, 1]}
                name="Fatigue"
                axisLine={false}
                tickLine={false}
                tick={{ fill: "#9CA3AF", fontSize: 11 }}
                label={{
                  value: "Fatigue Level",
                  position: "insideBottom",
                  offset: -5,
                  fill: "#9CA3AF",
                  fontSize: 11,
                }}
              />
              <YAxis
                dataKey="qualityRating"
                type="number"
                domain={[0.5, 4.5]}
                ticks={[1, 2, 3, 4]}
                tickFormatter={(val) => RATING_LABELS[val] || ""}
                axisLine={false}
                tickLine={false}
                tick={{ fill: "#9CA3AF", fontSize: 11 }}
                width={80}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#111827",
                  border: "1px solid rgba(255,255,255,0.06)",
                  borderRadius: "12px",
                  boxShadow: "0 4px 16px rgba(0,0,0,0.3)",
                }}
                formatter={(value: number, name: string) => {
                  if (name === "qualityRating") {
                    return [RATING_LABELS[value] || value, "Quality"];
                  }
                  return [(value * 100).toFixed(0) + "%", "Fatigue"];
                }}
              />
              <ReferenceLine
                x={0.5}
                stroke="#EF4444"
                strokeDasharray="3 3"
                strokeWidth={1}
                label={{
                  value: "High Fatigue",
                  position: "top",
                  fill: "#EF4444",
                  fontSize: 10,
                }}
              />
              <Scatter
                data={data}
                fill="#00D4FF"
                fillOpacity={0.6}
                r={5}
              />
            </ScatterChart>
          </ResponsiveContainer>
        </div>
      )}
    </Card>
  );
}
