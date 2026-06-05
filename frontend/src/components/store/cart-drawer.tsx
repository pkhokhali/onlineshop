"use client";

import { Minus, Plus, ShoppingCart, Trash2, X } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { useCart } from "@/lib/cart";
import { formatNPR } from "@/lib/utils";

export function CartDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { items, subtotal, setQty, remove, clear } = useCart();
  const { toast } = useToast();
  const [placing, setPlacing] = useState(false);

  function checkout() {
    setPlacing(true);
    // Demo checkout: a public order-placement API is part of a later phase.
    setTimeout(() => {
      setPlacing(false);
      clear();
      onClose();
      toast("Order placed! We'll reach out to confirm delivery.", "success");
    }, 900);
  }

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50">
      <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm animate-fade-in" onClick={onClose} />
      <div className="absolute right-0 top-0 flex h-full w-full max-w-md flex-col bg-card shadow-soft animate-fade-in">
        <div className="flex items-center justify-between border-b border-border p-5">
          <h2 className="flex items-center gap-2 text-lg font-semibold">
            <ShoppingCart className="h-5 w-5" /> Your cart
          </h2>
          <button onClick={onClose} className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted">
            <X className="h-5 w-5" />
          </button>
        </div>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-2 text-center text-muted-foreground">
            <ShoppingCart className="h-10 w-10 opacity-40" />
            <p>Your cart is empty.</p>
          </div>
        ) : (
          <>
            <div className="flex-1 space-y-4 overflow-y-auto p-5">
              {items.map((item) => (
                <div key={item.variantId} className="flex gap-3">
                  <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-muted">
                    {item.image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={item.image} alt={item.productName} className="h-full w-full object-cover" />
                    ) : (
                      <ShoppingCart className="h-6 w-6 text-muted-foreground/40" />
                    )}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-foreground">{item.productName}</p>
                    <p className="text-xs text-muted-foreground">{formatNPR(item.price)}</p>
                    <div className="mt-2 flex items-center gap-2">
                      <button
                        onClick={() => setQty(item.variantId, item.quantity - 1)}
                        className="flex h-6 w-6 items-center justify-center rounded-md border border-border hover:bg-muted"
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="w-6 text-center text-sm">{item.quantity}</span>
                      <button
                        onClick={() => setQty(item.variantId, item.quantity + 1)}
                        className="flex h-6 w-6 items-center justify-center rounded-md border border-border hover:bg-muted"
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                  <div className="flex flex-col items-end justify-between">
                    <span className="text-sm font-semibold">{formatNPR(item.price * item.quantity)}</span>
                    <button
                      onClick={() => remove(item.variantId)}
                      className="text-muted-foreground hover:text-danger"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="border-t border-border p-5">
              <div className="mb-4 flex items-center justify-between text-base font-semibold">
                <span>Subtotal</span>
                <span>{formatNPR(subtotal)}</span>
              </div>
              <Button className="w-full" size="lg" loading={placing} onClick={checkout}>
                Checkout
              </Button>
              <p className="mt-2 text-center text-xs text-muted-foreground">
                Cash on delivery available across Nepal.
              </p>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
