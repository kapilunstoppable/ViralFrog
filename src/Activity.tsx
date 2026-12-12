import React from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
export default function Activity({ data }) {
  return (
    <ResponsiveContainer width="100%" height={190}>
      <AreaChart data={data} margin={{ left: -30, top: 10, right: 10 }}>
        <defs>
          <linearGradient id="fill" x2="0" y2="1">
            <stop stopColor="#9761ff" stopOpacity=".5" />
            <stop offset="100%" stopColor="#9761ff" stopOpacity=".01" />
          </linearGradient>
        </defs>
        <CartesianGrid
          vertical={false}
          stroke="#85819733"
          strokeDasharray="4 4"
        />
        <XAxis
          dataKey="day"
          tick={{ fill: "#9998ae" }}
          axisLine={false}
          tickLine={false}
          fontSize={11}
          tickMargin={10}
        />
        <YAxis
          allowDecimals={false}
          tick={{ fill: "#9998ae" }}
          axisLine={false}
          tickLine={false}
          fontSize={11}
        />
        <Tooltip
          contentStyle={{
            background: "#171524",
            color: "white",
            borderRadius: 10,
          }}
        />
        <Area
          type="monotone"
          dataKey="Ideas"
          stroke="#a37aff"
          strokeWidth={3}
          fill="url(#fill)"
          dot={{ r: 3, fill: "#a37aff" }}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}
