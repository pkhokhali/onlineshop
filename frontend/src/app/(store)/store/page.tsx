"use client";

import { useQuery } from "@tanstack/react-query";
import { Package, Search, Sparkles } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import { Input } from "@/components/ui/input";
import { EmptyState, Skeleton } from "@/components/ui/misc";
import { useToast } from "@/components/ui/toast";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import { useCart } from "@/lib/cart";
import type { Paginated, ProductListItem } from "@/lib/types";
import { cn, formatNPR } from "@/lib/utils";

interface Category {
  id: number;
  name: string;
}

export default function StorefrontPage() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<number | null>(null);
  const { add } = useCart();
  const { toast } = useToast();

  const { data: categories } = useQuery({
    queryKey: ["store-categories"],
    queryFn: async () => (await api.get<Category[]>("/store/categories/")).data,
  });

  const { data, isLoading } = useQuery({
    queryKey: ["store-products", search, category],
    queryFn: async () => {
      const params: Record<string, string | number> = {};
      if (search) params.search = search;
      if (category) params.category = category;
      return (await api.get<Paginated<ProductListItem>>("/store/products/", { params })).data;
    },
  });

  const products = data?.results ?? [];

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-sidebar text-sidebar-foreground">
        <div className="absolute -right-20 -top-20 h-80 w-80 rounded-full bg-primary/30 blur-3xl" />
        <div className="mx-auto max-w-6xl px-4 py-16">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-medium text-sidebar-muted">
            <Sparkles className="h-3.5 w-3.5" /> Handpicked for Nepal
          </div>
          <h1 className="mt-4 max-w-2xl text-4xl font-bold leading-tight sm:text-5xl">
            Quality products, delivered to your doorstep.
          </h1>
          <p className="mt-3 max-w-xl text-sidebar-muted">
            Shop apparel, cosmetics, electronics and more — with cash on delivery across the country.
          </p>
          <div className="relative mt-6 max-w-md">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search products…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="h-12 pl-9 text-foreground"
            />
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 py-10">
        {/* Categories */}
        <div className="mb-8 flex flex-wrap gap-2">
          <button
            onClick={() => setCategory(null)}
            className={cn(
              "rounded-full border px-4 py-1.5 text-sm font-medium transition-colors",
              category === null
                ? "border-primary bg-primary text-white"
                : "border-border bg-card text-foreground hover:border-primary"
            )}
          >
            All
          </button>
          {categories?.map((c) => (
            <button
              key={c.id}
              onClick={() => setCategory(c.id)}
              className={cn(
                "rounded-full border px-4 py-1.5 text-sm font-medium transition-colors",
                category === c.id
                  ? "border-primary bg-primary text-white"
                  : "border-border bg-card text-foreground hover:border-primary"
              )}
            >
              {c.name}
            </button>
          ))}
        </div>

        {isLoading ? (
          <div className="grid grid-cols-2 gap-5 md:grid-cols-3 lg:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <Skeleton key={i} className="h-72 w-full rounded-2xl" />
            ))}
          </div>
        ) : products.length === 0 ? (
          <EmptyState icon={Package} title="No products found" description="Try a different search or category." />
        ) : (
          <div className="grid grid-cols-2 gap-5 md:grid-cols-3 lg:grid-cols-4">
            {products.map((p) => (
              <div
                key={p.id}
                className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-card transition-shadow hover:shadow-soft"
              >
                <Link
                  href={`/store/products/${p.slug}`}
                  className="relative flex aspect-square items-center justify-center overflow-hidden bg-muted"
                >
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
                </Link>
                <div className="flex flex-1 flex-col p-4">
                  <div className="text-xs text-muted-foreground">{p.category_name}</div>
                  <Link href={`/store/products/${p.slug}`}>
                    <h3 className="mt-0.5 line-clamp-1 font-semibold text-foreground hover:text-primary">
                      {p.name}
                    </h3>
                  </Link>
                  <div className="mt-auto flex items-center justify-between pt-3">
                    <span className="font-bold text-foreground">
                      {p.price ? formatNPR(p.price) : "—"}
                    </span>
                  </div>
                  <Button
                    size="sm"
                    className="mt-3 w-full"
                    onClick={() => {
                      add({
                        variantId: p.id,
                        productName: p.name,
                        sku: p.slug,
                        price: Number(p.price ?? 0),
                        image: p.primary_image,
                      });
                      toast("Added to cart.", "success");
                    }}
                  >
                    Add to cart
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
