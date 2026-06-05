"use client";

import { ArrowRight, ShoppingBag, Sparkles } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast";
import { extractError } from "@/lib/api";
import { useAuth } from "@/lib/auth";

const DEMO_ACCOUNTS = [
  { label: "Owner", email: "owner@demo.com" },
  { label: "Manager", email: "manager@demo.com" },
  { label: "Sales", email: "sales@demo.com" },
  { label: "Inventory", email: "inventory@demo.com" },
];

export default function LoginPage() {
  const { login, user, loading } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const [email, setEmail] = useState("owner@demo.com");
  const [password, setPassword] = useState("Passw0rd!");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!loading && user) {
      router.replace(user.role === "customer" ? "/store" : "/dashboard");
    }
  }, [user, loading, router]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      await login(email, password);
      toast("Welcome back!", "success");
      router.replace("/dashboard");
    } catch (err) {
      toast(extractError(err), "error");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-screen">
      {/* Brand panel */}
      <div className="relative hidden w-1/2 flex-col justify-between overflow-hidden bg-sidebar p-12 text-sidebar-foreground lg:flex">
        <div className="absolute -right-24 -top-24 h-96 w-96 rounded-full bg-primary/30 blur-3xl" />
        <div className="absolute -bottom-32 -left-16 h-96 w-96 rounded-full bg-indigo-500/20 blur-3xl" />
        <div className="relative flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary">
            <ShoppingBag className="h-5 w-5 text-white" />
          </div>
          <span className="text-lg font-semibold">Social Commerce ERP</span>
        </div>
        <div className="relative space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-medium text-sidebar-muted">
            <Sparkles className="h-3.5 w-3.5" /> Built for Nepalese businesses
          </div>
          <h1 className="text-4xl font-bold leading-tight">
            Sell everywhere.
            <br />
            Manage in one place.
          </h1>
          <p className="max-w-md text-sidebar-muted">
            Unify orders from Instagram, Facebook, TikTok, WhatsApp and your website —
            with CRM, inventory, deliveries and analytics in a single dashboard.
          </p>
          <div className="flex gap-8 pt-4">
            {[
              ["10+", "Modules"],
              ["BS/AD", "Calendar"],
              ["eSewa", "Khalti & more"],
            ].map(([big, small]) => (
              <div key={big}>
                <div className="text-2xl font-bold">{big}</div>
                <div className="text-sm text-sidebar-muted">{small}</div>
              </div>
            ))}
          </div>
        </div>
        <p className="relative text-sm text-sidebar-muted">
          © {new Date().getFullYear()} Social Commerce ERP
        </p>
      </div>

      {/* Form panel */}
      <div className="flex w-full items-center justify-center px-6 lg:w-1/2">
        <div className="w-full max-w-sm">
          <div className="mb-8 lg:hidden">
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary">
                <ShoppingBag className="h-5 w-5 text-white" />
              </div>
              <span className="text-lg font-semibold">Social Commerce ERP</span>
            </div>
          </div>
          <h2 className="text-2xl font-bold text-foreground">Sign in</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Enter your credentials to access the dashboard.
          </p>

          <form onSubmit={onSubmit} className="mt-8 space-y-4">
            <div>
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@business.com"
                required
              />
            </div>
            <div>
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
              />
            </div>
            <Button type="submit" loading={submitting} className="w-full" size="lg">
              Sign in <ArrowRight className="h-4 w-4" />
            </Button>
          </form>

          <div className="mt-8 rounded-xl border border-border bg-muted/40 p-4">
            <p className="text-xs font-medium text-muted-foreground">
              Demo accounts (password: Passw0rd!)
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {DEMO_ACCOUNTS.map((acc) => (
                <button
                  key={acc.email}
                  type="button"
                  onClick={() => {
                    setEmail(acc.email);
                    setPassword("Passw0rd!");
                  }}
                  className="rounded-lg border border-border bg-card px-2.5 py-1 text-xs font-medium text-foreground transition-colors hover:border-primary hover:text-primary"
                >
                  {acc.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
