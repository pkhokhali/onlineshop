"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { PlusCircle, Search, Warehouse } from "lucide-react";
import { useState } from "react";

import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dialog } from "@/components/ui/dialog";
import { Input, Label, Select } from "@/components/ui/input";
import { EmptyState, Skeleton } from "@/components/ui/misc";
import { TBody, TD, TH, THead, TR, Table } from "@/components/ui/table";
import { useToast } from "@/components/ui/toast";
import { api, extractError } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import type { Paginated, StockLevel } from "@/lib/types";
import { cn, formatNumber } from "@/lib/utils";

export default function InventoryPage() {
  const qc = useQueryClient();
  const { toast } = useToast();
  const { can } = useAuth();
  const [search, setSearch] = useState("");
  const [lowOnly, setLowOnly] = useState(false);
  const [adjusting, setAdjusting] = useState<StockLevel | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ["stock-levels", search, lowOnly],
    queryFn: async () => {
      const url = lowOnly ? "/inventory/stock-levels/low_stock/" : "/inventory/stock-levels/";
      const params: Record<string, string> = {};
      if (search && !lowOnly) params.search = search;
      const res = await api.get(url, { params });
      return (res.data.results ? res.data : { results: res.data }) as Paginated<StockLevel>;
    },
  });

  const levels = data?.results ?? [];

  return (
    <div>
      <PageHeader
        title="Inventory"
        description="Stock levels across warehouses with low-stock visibility."
      />

      <Card className="mb-4">
        <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search by SKU or product…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
              disabled={lowOnly}
            />
          </div>
          <Button
            variant={lowOnly ? "primary" : "outline"}
            size="md"
            onClick={() => setLowOnly((v) => !v)}
          >
            Low stock only
          </Button>
        </div>
      </Card>

      <Card>
        {isLoading ? (
          <div className="space-y-3 p-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-12 w-full" />
            ))}
          </div>
        ) : levels.length === 0 ? (
          <EmptyState icon={Warehouse} title="No stock records" />
        ) : (
          <Table>
            <THead>
              <TR>
                <TH>Product / Variant</TH>
                <TH>SKU</TH>
                <TH>Warehouse</TH>
                <TH className="text-right">On hand</TH>
                {can("inventory.manage") && <TH className="text-right">Action</TH>}
              </TR>
            </THead>
            <TBody>
              {levels.map((lvl) => {
                const low = lvl.quantity <= 5;
                return (
                  <TR key={lvl.id}>
                    <TD className="font-medium">{lvl.variant_name}</TD>
                    <TD className="text-muted-foreground">{lvl.variant_sku}</TD>
                    <TD className="text-muted-foreground">{lvl.warehouse_name}</TD>
                    <TD className="text-right">
                      <span
                        className={cn(
                          "font-semibold",
                          low ? "text-amber-600" : "text-foreground"
                        )}
                      >
                        {formatNumber(lvl.quantity)}
                      </span>
                    </TD>
                    {can("inventory.manage") && (
                      <TD className="text-right">
                        <Button size="sm" variant="ghost" onClick={() => setAdjusting(lvl)}>
                          <PlusCircle className="h-4 w-4" /> Adjust
                        </Button>
                      </TD>
                    )}
                  </TR>
                );
              })}
            </TBody>
          </Table>
        )}
      </Card>

      <AdjustDialog
        level={adjusting}
        onClose={() => setAdjusting(null)}
        onDone={() => {
          qc.invalidateQueries({ queryKey: ["stock-levels"] });
          setAdjusting(null);
          toast("Stock updated.", "success");
        }}
        onError={(e) => toast(e, "error")}
      />
    </div>
  );
}

function AdjustDialog({
  level,
  onClose,
  onDone,
  onError,
}: {
  level: StockLevel | null;
  onClose: () => void;
  onDone: () => void;
  onError: (msg: string) => void;
}) {
  const [type, setType] = useState("in");
  const [qty, setQty] = useState("1");
  const [reason, setReason] = useState("");

  const mutation = useMutation({
    mutationFn: async () => {
      if (!level) return;
      const amount = Math.abs(parseInt(qty, 10) || 0);
      const signed = ["out", "damage"].includes(type) ? -amount : amount;
      return api.post("/inventory/transactions/adjust/", {
        variant: level.variant,
        warehouse: level.warehouse,
        transaction_type: type,
        quantity: signed,
        reason,
      });
    },
    onSuccess: onDone,
    onError: (err) => onError(extractError(err)),
  });

  return (
    <Dialog
      open={!!level}
      onClose={onClose}
      title="Adjust stock"
      description={level ? `${level.variant_name} · ${level.variant_sku}` : ""}
    >
      <div className="space-y-4">
        <div>
          <Label>Movement type</Label>
          <Select value={type} onChange={(e) => setType(e.target.value)}>
            <option value="in">Stock In (+)</option>
            <option value="out">Stock Out (−)</option>
            <option value="adjustment">Adjustment (+)</option>
            <option value="damage">Damage (−)</option>
            <option value="return">Return (+)</option>
          </Select>
        </div>
        <div>
          <Label>Quantity</Label>
          <Input
            type="number"
            min="1"
            value={qty}
            onChange={(e) => setQty(e.target.value)}
          />
        </div>
        <div>
          <Label>Reason (optional)</Label>
          <Input value={reason} onChange={(e) => setReason(e.target.value)} placeholder="e.g. New shipment" />
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button loading={mutation.isPending} onClick={() => mutation.mutate()}>
            Apply
          </Button>
        </div>
      </div>
    </Dialog>
  );
}
