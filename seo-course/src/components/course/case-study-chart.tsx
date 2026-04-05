"use client";

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
} from "recharts";

const saasTrafficData = [
  { month: "Month 1", traffic: 200, keywords: 5 },
  { month: "Month 2", traffic: 350, keywords: 12 },
  { month: "Month 3", traffic: 500, keywords: 28 },
  { month: "Month 4", traffic: 1200, keywords: 65 },
  { month: "Month 5", traffic: 2800, keywords: 120 },
  { month: "Month 6", traffic: 5000, keywords: 210 },
  { month: "Month 7", traffic: 8500, keywords: 340 },
  { month: "Month 8", traffic: 14000, keywords: 480 },
  { month: "Month 9", traffic: 22000, keywords: 650 },
  { month: "Month 10", traffic: 35000, keywords: 820 },
  { month: "Month 11", traffic: 52000, keywords: 980 },
  { month: "Month 12", traffic: 68000, keywords: 1150 },
  { month: "Month 13", traffic: 78000, keywords: 1300 },
  { month: "Month 14", traffic: 85000, keywords: 1420 },
  { month: "Month 15", traffic: 90000, keywords: 1510 },
  { month: "Month 16", traffic: 94000, keywords: 1580 },
  { month: "Month 17", traffic: 97000, keywords: 1630 },
  { month: "Month 18", traffic: 102000, keywords: 1700 },
];

const localBusinessData = [
  { metric: "Map Pack Views", before: 120, after: 2800 },
  { metric: "Phone Calls", before: 15, after: 66 },
  { metric: "Website Clicks", before: 45, after: 380 },
  { metric: "Direction Requests", before: 22, after: 195 },
  { metric: "Reviews", before: 23, after: 214 },
];

const ecommerceData = [
  { month: "Before", indexed: 6000, traffic: 12000, revenue: 45000 },
  { month: "Month 1", indexed: 6500, traffic: 13500, revenue: 48000 },
  { month: "Month 2", indexed: 7200, traffic: 16000, revenue: 55000 },
  { month: "Month 3", indexed: 8000, traffic: 21000, revenue: 68000 },
  { month: "Month 4", indexed: 8600, traffic: 26000, revenue: 82000 },
  { month: "Month 5", indexed: 9000, traffic: 31000, revenue: 98000 },
  { month: "Month 6", indexed: 9500, traffic: 37800, revenue: 126000 },
];

interface ChartProps {
  type: "saas-traffic" | "local-business" | "ecommerce";
}

export function CaseStudyChart({ type }: ChartProps) {
  if (type === "saas-traffic") {
    return (
      <div className="w-full">
        <h4 className="text-sm font-semibold mb-4">Organic Traffic Growth (Monthly Visits)</h4>
        <ResponsiveContainer width="100%" height={300}>
          <AreaChart data={saasTrafficData}>
            <defs>
              <linearGradient id="trafficGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#6d28d9" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#6d28d9" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
            <XAxis dataKey="month" tick={{ fontSize: 11 }} className="text-muted-foreground" interval={2} />
            <YAxis tick={{ fontSize: 11 }} className="text-muted-foreground" />
            <RechartsTooltip
              contentStyle={{
                backgroundColor: "var(--card)",
                border: "1px solid var(--border)",
                borderRadius: "8px",
                fontSize: "12px",
              }}
            />
            <Area type="monotone" dataKey="traffic" stroke="#6d28d9" fill="url(#trafficGrad)" strokeWidth={2} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    );
  }

  if (type === "local-business") {
    return (
      <div className="w-full">
        <h4 className="text-sm font-semibold mb-4">Before vs After (Monthly Metrics)</h4>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={localBusinessData}>
            <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
            <XAxis dataKey="metric" tick={{ fontSize: 10 }} className="text-muted-foreground" />
            <YAxis tick={{ fontSize: 11 }} className="text-muted-foreground" />
            <RechartsTooltip
              contentStyle={{
                backgroundColor: "var(--card)",
                border: "1px solid var(--border)",
                borderRadius: "8px",
                fontSize: "12px",
              }}
            />
            <Bar dataKey="before" fill="#ef4444" name="Before" radius={[4, 4, 0, 0]} />
            <Bar dataKey="after" fill="#22c55e" name="After" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    );
  }

  return (
    <div className="w-full">
      <h4 className="text-sm font-semibold mb-4">E-commerce Recovery: Traffic & Revenue</h4>
      <ResponsiveContainer width="100%" height={300}>
        <AreaChart data={ecommerceData}>
          <defs>
            <linearGradient id="revenueGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#22c55e" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="trafficGrad2" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#2563eb" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#2563eb" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
          <XAxis dataKey="month" tick={{ fontSize: 11 }} className="text-muted-foreground" />
          <YAxis tick={{ fontSize: 11 }} className="text-muted-foreground" />
          <RechartsTooltip
            contentStyle={{
              backgroundColor: "var(--card)",
              border: "1px solid var(--border)",
              borderRadius: "8px",
              fontSize: "12px",
            }}
          />
          <Area type="monotone" dataKey="traffic" stroke="#2563eb" fill="url(#trafficGrad2)" strokeWidth={2} name="Traffic" />
          <Area type="monotone" dataKey="revenue" stroke="#22c55e" fill="url(#revenueGrad)" strokeWidth={2} name="Revenue ($)" />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
