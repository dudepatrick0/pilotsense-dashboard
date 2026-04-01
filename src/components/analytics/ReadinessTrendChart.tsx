"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";
import { Card, CardHeader } from "@/components/ui/Card";

interface ReadinessTrendChartProps {
  data: { day: string; avg: number; count: number }[];
}

export function ReadinessTrendChart({ data }: ReadinessTrendChartProps) {
  function getBarColor(value: number): string {
    if (value >= 8.5) return "#10B981"; // green
    if (value >= 7.0) return "#F59E0B"; // amber
    if (value >= 5.0) return "#F97316"; // orange
    return "#EF4444"; // red
  }

  return (
    <Card>
      <CardHeader
        title="Readiness by Day of Week"
        subtitle="Average scores over 30 days"
      />
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 5, right: 10, left: -10, bottom: 5 }}>
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="rgba(255,255,255,0.06)"
              vertical={false}
            />
            <XAxis
              dataKey="day"
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#9CA3AF", fontSize: 12 }}
            />
            <YAxis
              domain={[0, 10]}
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#9CA3AF", fontSize: 12 }}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: "#111827",
                border: "1px solid rgba(255,255,255,0.06)",
                borderRadius: "12px",
                boxShadow: "0 4px 16px rgba(0,0,0,0.3)",
              }}
              labelStyle={{ color: "#F9FAFB", fontWeight: 600 }}
              itemStyle={{ color: "#9CA3AF" }}
              formatter={(value: number, name: string) => [
                value.toFixed(1),
                "Avg Readiness",
              ]}
            />
            <Bar dataKey="avg" radius={[6, 6, 0, 0]} maxBarSize={40}>
              {data.map((entry, index) => (
                <Cell key={index} fill={getBarColor(entry.avg)} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}
