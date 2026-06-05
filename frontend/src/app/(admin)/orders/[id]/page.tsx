"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Clock, CreditCard, MapPin, Package } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";

import { PageHeader } from "@/components/layout/page-header";
import { StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PageLoader } from "@/components/ui/misc";
import { TBody, TD, TH, THead, TR, Table } from "@/components/ui/table";
import { useToast } from "@/components/ui/toast";
import { api, extractError } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import type { OrderDetail, OrderStatus } from "@/lib/types";
import { cn, formatDateTime, formatNPR, titleCase } from "@/lib/utils";

const TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  draft: ["pending", "cancelled"],
  pending: ["confirmed", "cancelled"],
  confirmed: ["packed", "cancelled"],
  packed: ["shipped", "cancelled"],
  shipped: ["delivered", "returned"],
  delivered: ["completed", "returned"],
  completed: [],
  cancelled: [],
  returned: [],
};

export default function OrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const qc = useQueryClient();
  const { toast } = useToast();
  const { can } = useAuth();

  const { data: order, isLoading } = useQuery({
    queryKey: ["order", id],
    queryFn: async () => (await api.get<OrderDetail>(`/orders/${id}/`)).data,
  });

  const changeStatus = useMutation({
    mutationFn: async (status: OrderStatus) =>
      (await api.post(`/orders/${id}/change-status/`, { status })).data,
    onSuccess: (_, status) => {
      toast(`Order moved to ${titleCase(status)}.`, "success");
      qc.invalidateQueries({ queryKey: ["order", id] });
      qc.invalidateQueries({ queryKey: ["orders"] });
    },
    onError: (err) => toast(extractError(err), "error"),
  });

  if (isLoading || !order) return <PageLoader />;

  const nextStates = TRANSITIONS[order.status] ?? [];

  return (
    <div>
      <Link
        href="/orders"
        className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" /> Back to orders
      </Link>

      <PageHeader
        title={order.order_number}
        description={`Placed ${formatDateTime(order.created_at)} · ${titleCase(order.channel)}`}
        action={<StatusBadge status={order.status} />}
      />

      {nextStates.length > 0 && (
        <Card className="mb-6">
          <CardContent className="flex flex-wrap items-center gap-3 p-4">
            <span className="text-sm font-medium text-muted-foreground">Move order to:</span>
            {nextStates.map((s) => {
              const isCancel = s === "cancelled";
              const isReturn = s === "returned";
              if (isCancel && !can("orders.cancel")) return null;
              return (
                <Button
                  key={s}
                  size="sm"
                  variant={isCancel || isReturn ? "outline" : "primary"}
                  loading={changeStatus.isPending && changeStatus.variables === s}
                  onClick={() => changeStatus.mutate(s)}
                  className={cn(isCancel && "text-danger hover:bg-danger/10")}
                >
                  {titleCase(s)}
                </Button>
              );
            })}
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Package className="h-4 w-4 text-muted-foreground" /> Items
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <THead>
                  <TR>
                    <TH>Product</TH>
                    <TH>SKU</TH>
                    <TH className="text-right">Price</TH>
                    <TH className="text-center">Qty</TH>
                    <TH className="text-right">Total</TH>
                  </TR>
                </THead>
                <TBody>
                  {order.items.map((item) => (
                    <TR key={item.id}>
                      <TD className="font-medium">{item.product_name}</TD>
                      <TD className="text-muted-foreground">{item.sku}</TD>
                      <TD className="text-right">{formatNPR(item.unit_price)}</TD>
                      <TD className="text-center">{item.quantity}</TD>
                      <TD className="text-right font-semibold">{formatNPR(item.line_total)}</TD>
                    </TR>
                  ))}
                </TBody>
              </Table>
              <div className="space-y-2 border-t border-border p-5 text-sm">
                <Row label="Subtotal" value={formatNPR(order.subtotal)} />
                {Number(order.discount) > 0 && (
                  <Row label="Discount" value={`- ${formatNPR(order.discount)}`} />
                )}
                <Row label="Delivery" value={formatNPR(order.delivery_charge)} />
                <Row label="VAT" value={formatNPR(order.tax)} />
                <div className="flex justify-between border-t border-border pt-2 text-base font-bold">
                  <span>Total</span>
                  <span>{formatNPR(order.total)}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-muted-foreground" /> Timeline
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ol className="relative space-y-5 border-l border-border pl-6">
                {order.history.map((h) => (
                  <li key={h.id} className="relative">
                    <span className="absolute -left-[27px] top-1 h-3 w-3 rounded-full border-2 border-card bg-primary" />
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-foreground">
                        {h.from_status ? `${titleCase(h.from_status)} → ` : ""}
                        {titleCase(h.to_status)}
                      </span>
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {formatDateTime(h.created_at)}
                      {h.changed_by_name ? ` · ${h.changed_by_name}` : ""}
                    </div>
                    {h.note && <p className="mt-0.5 text-sm text-muted-foreground">{h.note}</p>}
                  </li>
                ))}
              </ol>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Customer</CardTitle>
            </CardHeader>
            <CardContent className="text-sm">
              <p className="font-medium text-foreground">{order.customer_name}</p>
              {order.shipping_phone && (
                <p className="text-muted-foreground">{order.shipping_phone}</p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-muted-foreground" /> Shipping
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-0.5 text-sm text-muted-foreground">
              <p className="font-medium text-foreground">{order.shipping_name || "—"}</p>
              <p>{order.shipping_street}</p>
              <p>
                {[order.shipping_municipality, order.shipping_district, order.shipping_province]
                  .filter(Boolean)
                  .join(", ")}
              </p>
              {order.shipping_ward && <p>Ward {order.shipping_ward}</p>}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="h-4 w-4 text-muted-foreground" /> Payment
              </CardTitle>
            </CardHeader>
            <CardContent className="text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Method</span>
                <span className="font-medium">{order.is_cod ? "Cash on Delivery" : "Online"}</span>
              </div>
              <div className="mt-1.5 flex justify-between">
                <span className="text-muted-foreground">Paid</span>
                <span className="font-medium">{formatNPR(order.amount_paid)}</span>
              </div>
              <div className="mt-1.5 flex justify-between">
                <span className="text-muted-foreground">Status</span>
                <span className={order.is_paid ? "font-medium text-emerald-600" : "font-medium text-amber-600"}>
                  {order.is_paid ? "Paid" : "Pending"}
                </span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-medium text-foreground">{value}</span>
    </div>
  );
}
