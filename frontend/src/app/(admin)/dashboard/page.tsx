"use client";

import { useQuery } from "@tanstack/react-query";
import {
  AlertTriangle,
  ArrowDownRight,
  ArrowUpRight,
  PackageCheck,
  ShoppingCart,
  TrendingUp,
  Users,
} from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/misc";
import { api } from "@/lib/api";
import type { DashboardData } from "@/lib/types";
import { cn, formatDate, formatNPR, formatNumber, titleCase } from "@/lib/utils";

const STATUS_COLORS: Record<string, string> = {
  draft: "#94a3b8",
  pending: "#f59e0b",
  confirmed: "#3b82f6",
  packed: "#8b5cf6",
  shipped: "#6366f1",
  delivered: "#10b981",
  completed: "#22c55e",
  cancelled: "#ef4444",
  returned: "#f97316",
};

export default function DashboardPage() {
  const { data, isLoading } = useQuery({
    queryKey: ["dashboard"],
    queryFn: async () => (await api.get<DashboardData>("/orders/reports/dashboard/")).data,
  });

  const kpis = [
    {
      label: "Revenue (30d)",
      value: data ? formatNPR(data.revenue_30d) : "—",
      icon: TrendingUp,
      trend: 12.5,
      tint: "bg-emerald-50 text-emerald-600",
    },
    {
      label: "Orders today",
      value: data ? formatNumber(data.orders_today) : "—",
      icon: ShoppingCart,
      trend: 4.2,
      tint: "bg-blue-50 text-blue-600",
    },
    {
      label: "Pending fulfillment",
      value: data ? formatNumber(data.pending_fulfillment) : "—",
      icon: PackageCheck,
      trend: -2.1,
      tint: "bg-violet-50 text-violet-600",
    },
    {
      label: "Low stock items",
      value: data ? formatNumber(data.low_stock_count) : "—",
      icon: AlertTriangle,
      trend: 0,
      tint: "bg-amber-50 text-amber-600",
    },
  ];

  const revenueData =
    data?.revenue_by_day.map((d) => ({
      day: formatDate(d.day),
      revenue: Number(d.revenue),
      orders: d.orders,
    })) ?? [];

  const statusData =
    data?.orders_by_status.map((s) => ({
      status: titleCase(s.status),
      raw: s.status,
      count: s.count,
    })) ?? [];

  return (
    <div>
      <PageHeader
        title="Dashboard"
        description="A snapshot of your store's performance over the last 30 days."
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          const TrendIcon = kpi.trend >= 0 ? ArrowUpRight : ArrowDownRight;
          return (
            <Card key={kpi.label}>
              <CardContent className="p-5">
                <div className="flex items-center justify-between">
                  <div className={cn("flex h-11 w-11 items-center justify-center rounded-xl", kpi.tint)}>
                    <Icon className="h-5 w-5" />
                  </div>
                  {kpi.trend !== 0 && (
                    <span
                      className={cn(
                        "inline-flex items-center gap-0.5 text-xs font-semibold",
                        kpi.trend > 0 ? "text-emerald-600" : "text-danger"
                      )}
                    >
                      <TrendIcon className="h-3.5 w-3.5" />
                      {Math.abs(kpi.trend)}%
                    </span>
                  )}
                </div>
                <div className="mt-4">
                  {isLoading ? (
                    <Skeleton className="h-8 w-24" />
                  ) : (
                    <div className="text-2xl font-bold text-foreground">{kpi.value}</div>
                  )}
                  <div className="mt-1 text-sm text-muted-foreground">{kpi.label}</div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Revenue trend</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-72 w-full" />
            ) : (
              <ResponsiveContainer width="100%" height={288}>
                <AreaChart data={revenueData} margin={{ left: -10, right: 8 }}>
                  <defs>
                    <linearGradient id="rev" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="hsl(245 75% 59%)" stopOpacity={0.3} />
                      <stop offset="100%" stopColor="hsl(245 75% 59%)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#eef2f7" vertical={false} />
                  <XAxis
                    dataKey="day"
                    tick={{ fontSize: 11, fill: "#94a3b8" }}
                    tickLine={false}
                    axisLine={false}
                    interval="preserveStartEnd"
                    minTickGap={28}
                  />
                  <YAxis
                    tick={{ fontSize: 11, fill: "#94a3b8" }}
                    tickLine={false}
                    axisLine={false}
                    width={64}
                    tickFormatter={(v) => formatNPR(v)}
                  />
                  <Tooltip
                    formatter={(v: number) => [formatNPR(v), "Revenue"]}
                    contentStyle={{
                      borderRadius: 12,
                      border: "1px solid #e2e8f0",
                      fontSize: 12,
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="revenue"
                    stroke="hsl(245 75% 59%)"
                    strokeWidth={2.5}
                    fill="url(#rev)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Orders by status</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-72 w-full" />
            ) : (
              <ResponsiveContainer width="100%" height={288}>
                <BarChart data={statusData} layout="vertical" margin={{ left: 24, right: 16 }}>
                  <XAxis type="number" hide />
                  <YAxis
                    type="category"
                    dataKey="status"
                    tick={{ fontSize: 11, fill: "#64748b" }}
                    tickLine={false}
                    axisLine={false}
                    width={70}
                  />
                  <Tooltip
                    cursor={{ fill: "#f8fafc" }}
                    contentStyle={{ borderRadius: 12, border: "1px solid #e2e8f0", fontSize: 12 }}
                  />
                  <Bar dataKey="count" radius={[0, 6, 6, 0]} barSize={18}>
                    {statusData.map((entry) => (
                      <Cell key={entry.raw} fill={STATUS_COLORS[entry.raw] ?? "#6366f1"} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Card>
          <CardContent className="flex items-center gap-4 p-5">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-accent text-accent-foreground">
              <Users className="h-6 w-6" />
            </div>
            <div>
              <div className="text-2xl font-bold text-foreground">
                {data ? formatNumber(data.total_customers) : "—"}
              </div>
              <div className="text-sm text-muted-foreground">Total customers</div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-4 p-5">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-accent text-accent-foreground">
              <PackageCheck className="h-6 w-6" />
            </div>
            <div>
              <div className="text-2xl font-bold text-foreground">
                {data ? formatNumber(data.total_products) : "—"}
              </div>
              <div className="text-sm text-muted-foreground">Products in catalog</div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
