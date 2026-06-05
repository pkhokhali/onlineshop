"use client";

import { useQuery } from "@tanstack/react-query";
import { TrendingUp } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState, Skeleton } from "@/components/ui/misc";
import { TBody, TD, TH, THead, TR, Table } from "@/components/ui/table";
import { api } from "@/lib/api";
import { formatNPR, formatNumber } from "@/lib/utils";

interface TopProduct {
  product_name: string;
  units: number;
  revenue: number;
}

export default function ReportsPage() {
  const { data, isLoading } = useQuery({
    queryKey: ["top-products"],
    queryFn: async () => (await api.get<TopProduct[]>("/orders/reports/top-products/")).data,
  });

  const products = data ?? [];
  const chartData = products.slice(0, 6).map((p) => ({
    name: p.product_name.length > 14 ? p.product_name.slice(0, 14) + "…" : p.product_name,
    revenue: Number(p.revenue),
  }));

  return (
    <div>
      <PageHeader title="Reports" description="Product performance and sales insights." />

      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Top products by revenue</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <Skeleton className="h-72 w-full" />
          ) : chartData.length === 0 ? (
            <EmptyState icon={TrendingUp} title="No sales data yet" />
          ) : (
            <ResponsiveContainer width="100%" height={288}>
              <BarChart data={chartData} margin={{ left: -8, right: 8 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#eef2f7" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: "#94a3b8" }} tickLine={false} axisLine={false} />
                <YAxis
                  tick={{ fontSize: 11, fill: "#94a3b8" }}
                  tickLine={false}
                  axisLine={false}
                  width={70}
                  tickFormatter={(v) => formatNPR(v)}
                />
                <Tooltip
                  formatter={(v: number) => [formatNPR(v), "Revenue"]}
                  contentStyle={{ borderRadius: 12, border: "1px solid #e2e8f0", fontSize: 12 }}
                />
                <Bar dataKey="revenue" radius={[6, 6, 0, 0]} fill="hsl(245 75% 59%)" barSize={36} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Product performance</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="space-y-3 p-4">
              {Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} className="h-10 w-full" />
              ))}
            </div>
          ) : (
            <Table>
              <THead>
                <TR>
                  <TH>Product</TH>
                  <TH className="text-right">Units sold</TH>
                  <TH className="text-right">Revenue</TH>
                </TR>
              </THead>
              <TBody>
                {products.map((p) => (
                  <TR key={p.product_name}>
                    <TD className="font-medium">{p.product_name}</TD>
                    <TD className="text-right">{formatNumber(p.units)}</TD>
                    <TD className="text-right font-semibold">{formatNPR(p.revenue)}</TD>
                  </TR>
                ))}
              </TBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
