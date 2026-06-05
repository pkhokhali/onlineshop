"use client";

import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, Check, Package, ShoppingCart, Truck } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { PageLoader } from "@/components/ui/misc";
import { useToast } from "@/components/ui/toast";
import { api } from "@/lib/api";
import { useCart } from "@/lib/cart";
import type { Variant } from "@/lib/types";
import { cn, formatNPR } from "@/lib/utils";

interface ProductImage {
  id: number;
  image: string;
  alt_text: string;
}
interface ProductDetail {
  id: number;
  name: string;
  slug: string;
  description: string;
  category_name: string | null;
  brand_name: string | null;
  variants: Variant[];
  images: ProductImage[];
}

export default function StoreProductPage() {
  const { slug } = useParams<{ slug: string }>();
  const { add } = useCart();
  const { toast } = useToast();
  const [variantId, setVariantId] = useState<number | null>(null);

  const { data: product, isLoading } = useQuery({
    queryKey: ["store-product", slug],
    queryFn: async () => (await api.get<ProductDetail>(`/store/products/${slug}/`)).data,
  });

  if (isLoading || !product) return <PageLoader />;

  const variant = product.variants.find((v) => v.id === variantId) ?? product.variants[0];
  const image = product.images[0]?.image ?? null;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <Link
        href="/store"
        className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" /> Back to shop
      </Link>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-2">
        <div className="flex aspect-square items-center justify-center overflow-hidden rounded-3xl bg-muted">
          {image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={image} alt={product.name} className="h-full w-full object-cover" />
          ) : (
            <Package className="h-20 w-20 text-muted-foreground/40" />
          )}
        </div>

        <div>
          {product.category_name && (
            <div className="text-sm font-medium text-primary">{product.category_name}</div>
          )}
          <h1 className="mt-1 text-3xl font-bold text-foreground">{product.name}</h1>
          {product.brand_name && (
            <p className="mt-1 text-sm text-muted-foreground">by {product.brand_name}</p>
          )}

          <div className="mt-4 text-3xl font-bold text-foreground">
            {variant ? formatNPR(variant.price) : "—"}
          </div>

          {product.description && (
            <p className="mt-4 leading-relaxed text-muted-foreground">{product.description}</p>
          )}

          {product.variants.length > 1 && (
            <div className="mt-6">
              <p className="mb-2 text-sm font-medium">Options</p>
              <div className="flex flex-wrap gap-2">
                {product.variants.map((v) => (
                  <button
                    key={v.id}
                    onClick={() => setVariantId(v.id)}
                    className={cn(
                      "rounded-lg border px-4 py-2 text-sm font-medium transition-colors",
                      variant?.id === v.id
                        ? "border-primary bg-accent text-accent-foreground"
                        : "border-border hover:border-primary"
                    )}
                  >
                    {v.name}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="mt-6 flex items-center gap-2 text-sm">
            {variant && variant.stock_on_hand > 0 ? (
              <span className="inline-flex items-center gap-1 text-emerald-600">
                <Check className="h-4 w-4" /> In stock
              </span>
            ) : (
              <span className="text-danger">Out of stock</span>
            )}
          </div>

          <Button
            size="lg"
            className="mt-6 w-full sm:w-auto"
            disabled={!variant || variant.stock_on_hand <= 0}
            onClick={() => {
              if (!variant) return;
              add({
                variantId: variant.id,
                productName: product.name,
                sku: variant.sku,
                price: Number(variant.price),
                image,
              });
              toast("Added to cart.", "success");
            }}
          >
            <ShoppingCart className="h-4 w-4" /> Add to cart
          </Button>

          <div className="mt-8 flex items-center gap-3 rounded-xl border border-border bg-muted/40 p-4 text-sm text-muted-foreground">
            <Truck className="h-5 w-5 text-primary" />
            Cash on delivery available nationwide · Dispatched within 1–2 days.
          </div>
        </div>
      </div>
    </div>
  );
}
