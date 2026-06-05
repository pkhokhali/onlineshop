"use client";

import {
  BarChart3,
  Boxes,
  LayoutDashboard,
  Package,
  Settings,
  ShoppingBag,
  ShoppingCart,
  Users,
  Warehouse,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { useAuth } from "@/lib/auth";
import { cn } from "@/lib/utils";

interface NavItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  capability?: string;
}

const NAV: { section: string; items: NavItem[] }[] = [
  {
    section: "Overview",
    items: [{ href: "/dashboard", label: "Dashboard", icon: LayoutDashboard, capability: "reports.view" }],
  },
  {
    section: "Sales",
    items: [
      { href: "/orders", label: "Orders", icon: ShoppingCart, capability: "orders.view" },
      { href: "/customers", label: "Customers", icon: Users, capability: "customers.view" },
    ],
  },
  {
    section: "Catalog",
    items: [
      { href: "/products", label: "Products", icon: Package, capability: "products.view" },
      { href: "/inventory", label: "Inventory", icon: Warehouse, capability: "inventory.view" },
    ],
  },
  {
    section: "Insights",
    items: [{ href: "/reports", label: "Reports", icon: BarChart3, capability: "reports.view" }],
  },
  {
    section: "Admin",
    items: [
      { href: "/staff", label: "Staff & Roles", icon: Boxes, capability: "users.manage" },
      { href: "/settings", label: "Settings", icon: Settings },
    ],
  },
];

export function Sidebar({ open, onClose }: { open: boolean; onClose: () => void }) {
  const pathname = usePathname();
  const { can, user } = useAuth();

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-30 bg-slate-900/40 lg:hidden"
          onClick={onClose}
        />
      )}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-40 flex w-64 flex-col bg-sidebar text-sidebar-foreground transition-transform lg:static lg:translate-x-0",
          open ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="flex h-16 items-center justify-between px-5">
          <Link href="/dashboard" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary">
              <ShoppingBag className="h-5 w-5 text-white" />
            </div>
            <span className="font-semibold">Commerce ERP</span>
          </Link>
          <button onClick={onClose} className="text-sidebar-muted lg:hidden">
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-4">
          {NAV.map((group) => {
            const items = group.items.filter(
              (it) => !it.capability || can(it.capability)
            );
            if (items.length === 0) return null;
            return (
              <div key={group.section}>
                <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-sidebar-muted">
                  {group.section}
                </p>
                <div className="space-y-1">
                  {items.map((item) => {
                    const active =
                      pathname === item.href || pathname.startsWith(item.href + "/");
                    const Icon = item.icon;
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={onClose}
                        className={cn(
                          "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                          active
                            ? "bg-sidebar-accent text-white"
                            : "text-sidebar-muted hover:bg-white/5 hover:text-sidebar-foreground"
                        )}
                      >
                        <Icon className="h-[18px] w-[18px]" />
                        {item.label}
                      </Link>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </nav>

        <div className="border-t border-white/5 p-4">
          <div className="rounded-xl bg-white/5 p-3 text-xs text-sidebar-muted">
            Signed in as
            <div className="mt-0.5 font-medium text-sidebar-foreground">
              {user?.full_name}
            </div>
            <div className="capitalize">{user?.role}</div>
          </div>
        </div>
      </aside>
    </>
  );
}
