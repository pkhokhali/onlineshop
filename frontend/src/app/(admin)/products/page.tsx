"use client";

import { useQuery } from "@tanstack/react-query";
import { Package, Search } from "lucide-react";
import { useState } from "react";

import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Input, Select } from "@/components/ui/input";
import { EmptyState, Skeleton } from "@/components/ui/misc";
import { api } from "@/lib/api";
import type { Paginated, ProductListItem } from "@/lib/types";
import { cn, formatNPR } from "@/lib/utils";

const STATUS_STYLES: Record<string, string> = {
  published: "bg-emerald-100 text-emerald-700",
  draft: "bg-slate-100 text-slate-600",
  archived: "bg-red-100 text-red-700",
};

export default function ProductsPage() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");

  const { data, isLoading } = useQuery({
    queryKey: ["products", search, status],
    queryFn: async () => {
      const params: Record<string, string> = {};
      if (search) params.search = search;
      if (status) params.status = status;
      return (await api.get<Paginated<ProductListItem>>("/products/", { params })).data;
    },
  });

  const products = data?.results ?? [];

  return (
    <div>
      <PageHeader title="Products" description="Manage your catalog, variants and pricing." />

      <Card className="mb-4">
        <div className="flex flex-col gap-3 p-4 sm:flex-row">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search products or SKU…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>
          <Select value={status} onChange={(e) => setStatus(e.target.value)} className="sm:w-44">
            <option value="">All statuses</option>
            <option value="published">Published</option>
            <option value="draft">Draft</option>
            <option value="archived">Archived</option>
          </Select>
        </div>
      </Card>

      {isLoading ? (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <Skeleton key={i} className="h-64 w-full rounded-2xl" />
          ))}
        </div>
      ) : products.length === 0 ? (
        <EmptyState icon={Package} title="No products yet" description="Add products to start selling." />
      ) : (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
          {products.map((p) => {
            const low = p.stock_on_hand <= 5;
            return (
              <Card key={p.id} className="group overflow-hidden transition-shadow hover:shadow-soft">
                <div className="relative flex aspect-square items-center justify-center overflow-hidden bg-muted">
                  {p.primary_image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={p.primary_image}
                      alt={p.name}
                      className="h-full w-full object-cover transition-transform group-hover:scale-105"
                    />
                  ) : (
                    <Package className="h-12 w-12 text-muted-foreground/40" />
                  )}
                  <Badge
                    className={cn(
                      "absolute left-3 top-3 capitalize",
                      STATUS_STYLES[p.status]
                    )}
                  >
                    {p.status}
                  </Badge>
                </div>
                <div className="p-4">
                  <div className="text-xs text-muted-foreground">{p.category_name ?? "Uncategorized"}</div>
                  <h3 className="mt-0.5 line-clamp-1 font-semibold text-foreground">{p.name}</h3>
                  <div className="mt-3 flex items-center justify-between">
                    <span className="font-bold text-foreground">
                      {p.price ? formatNPR(p.price) : "—"}
                    </span>
                    <span
                      className={cn(
                        "text-xs font-medium",
                        low ? "text-amber-600" : "text-muted-foreground"
                      )}
                    >
                      {p.stock_on_hand} in stock
                    </span>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
