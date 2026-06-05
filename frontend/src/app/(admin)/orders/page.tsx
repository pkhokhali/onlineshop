"use client";

import { useQuery } from "@tanstack/react-query";
import { Search, ShoppingCart } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import { PageHeader } from "@/components/layout/page-header";
import { StatusBadge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Input, Select } from "@/components/ui/input";
import { EmptyState, Skeleton } from "@/components/ui/misc";
import { TBody, TD, TH, THead, TR, Table } from "@/components/ui/table";
import { api } from "@/lib/api";
import type { OrderListItem, OrderStatus, Paginated } from "@/lib/types";
import { formatDate, formatNPR, titleCase } from "@/lib/utils";

const STATUSES: OrderStatus[] = [
  "draft",
  "pending",
  "confirmed",
  "packed",
  "shipped",
  "delivered",
  "completed",
  "cancelled",
  "returned",
];

export default function OrdersPage() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");

  const { data, isLoading } = useQuery({
    queryKey: ["orders", search, status],
    queryFn: async () => {
      const params: Record<string, string> = {};
      if (search) params.search = search;
      if (status) params.status = status;
      return (await api.get<Paginated<OrderListItem>>("/orders/", { params })).data;
    },
  });

  const orders = data?.results ?? [];

  return (
    <div>
      <PageHeader title="Orders" description="Track and manage orders across every sales channel." />

      <Card className="mb-4">
        <div className="flex flex-col gap-3 p-4 sm:flex-row">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search by order number, customer or phone…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>
          <Select value={status} onChange={(e) => setStatus(e.target.value)} className="sm:w-48">
            <option value="">All statuses</option>
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {titleCase(s)}
              </option>
            ))}
          </Select>
        </div>
      </Card>

      <Card>
        {isLoading ? (
          <div className="space-y-3 p-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-12 w-full" />
            ))}
          </div>
        ) : orders.length === 0 ? (
          <EmptyState
            icon={ShoppingCart}
            title="No orders found"
            description="Orders from your channels will appear here once created."
          />
        ) : (
          <Table>
            <THead>
              <TR>
                <TH>Order</TH>
                <TH>Customer</TH>
                <TH>Channel</TH>
                <TH>Status</TH>
                <TH>Payment</TH>
                <TH className="text-right">Total</TH>
                <TH>Date</TH>
              </TR>
            </THead>
            <TBody>
              {orders.map((order) => (
                <TR key={order.id} className="cursor-pointer">
                  <TD>
                    <Link href={`/orders/${order.id}`} className="font-medium text-primary hover:underline">
                      {order.order_number}
                    </Link>
                    <div className="text-xs text-muted-foreground">{order.item_count} item(s)</div>
                  </TD>
                  <TD className="font-medium">{order.customer_name}</TD>
                  <TD className="capitalize text-muted-foreground">{order.channel}</TD>
                  <TD>
                    <StatusBadge status={order.status} />
                  </TD>
                  <TD>
                    {order.is_paid ? (
                      <span className="text-xs font-medium text-emerald-600">Paid</span>
                    ) : (
                      <span className="text-xs font-medium text-amber-600">
                        {order.is_cod ? "COD" : "Unpaid"}
                      </span>
                    )}
                  </TD>
                  <TD className="text-right font-semibold">{formatNPR(order.total)}</TD>
                  <TD className="whitespace-nowrap text-muted-foreground">
                    {formatDate(order.created_at)}
                  </TD>
                </TR>
              ))}
            </TBody>
          </Table>
        )}
      </Card>

      {data && (
        <p className="mt-3 text-sm text-muted-foreground">
          Showing {orders.length} of {data.count} orders
        </p>
      )}
    </div>
  );
}
