"use client";

import { useQuery } from "@tanstack/react-query";
import { Search, Users } from "lucide-react";
import { useState } from "react";

import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Input, Select } from "@/components/ui/input";
import { Avatar, EmptyState, Skeleton } from "@/components/ui/misc";
import { TBody, TD, TH, THead, TR, Table } from "@/components/ui/table";
import { api } from "@/lib/api";
import type { CustomerListItem, Paginated } from "@/lib/types";
import { formatDate, formatNumber, titleCase } from "@/lib/utils";

const SEGMENTS = ["new", "regular", "vip", "at_risk", "inactive"];

const SEGMENT_STYLES: Record<string, string> = {
  new: "bg-blue-100 text-blue-700",
  regular: "bg-slate-100 text-slate-600",
  vip: "bg-violet-100 text-violet-700",
  at_risk: "bg-amber-100 text-amber-700",
  inactive: "bg-red-100 text-red-700",
};

export default function CustomersPage() {
  const [search, setSearch] = useState("");
  const [segment, setSegment] = useState("");

  const { data, isLoading } = useQuery({
    queryKey: ["customers", search, segment],
    queryFn: async () => {
      const params: Record<string, string> = {};
      if (search) params.search = search;
      if (segment) params.segment = segment;
      return (await api.get<Paginated<CustomerListItem>>("/crm/", { params })).data;
    },
  });

  const customers = data?.results ?? [];

  return (
    <div>
      <PageHeader title="Customers" description="Your CRM — profiles, segments and loyalty." />

      <Card className="mb-4">
        <div className="flex flex-col gap-3 p-4 sm:flex-row">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search by name, email or phone…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>
          <Select value={segment} onChange={(e) => setSegment(e.target.value)} className="sm:w-44">
            <option value="">All segments</option>
            {SEGMENTS.map((s) => (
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
        ) : customers.length === 0 ? (
          <EmptyState icon={Users} title="No customers found" />
        ) : (
          <Table>
            <THead>
              <TR>
                <TH>Customer</TH>
                <TH>Contact</TH>
                <TH>Segment</TH>
                <TH>Tags</TH>
                <TH className="text-right">Loyalty</TH>
                <TH>Joined</TH>
              </TR>
            </THead>
            <TBody>
              {customers.map((c) => (
                <TR key={c.id}>
                  <TD>
                    <div className="flex items-center gap-3">
                      <Avatar name={c.full_name} />
                      <span className="font-medium">{c.full_name}</span>
                    </div>
                  </TD>
                  <TD className="text-muted-foreground">
                    <div>{c.phone || "—"}</div>
                    <div className="text-xs">{c.email}</div>
                  </TD>
                  <TD>
                    <Badge className={SEGMENT_STYLES[c.segment] ?? "bg-slate-100 text-slate-600"}>
                      {titleCase(c.segment)}
                    </Badge>
                  </TD>
                  <TD>
                    <div className="flex flex-wrap gap-1">
                      {c.tags.map((t) => (
                        <span
                          key={t.id}
                          className="rounded-full px-2 py-0.5 text-xs font-medium"
                          style={{ backgroundColor: `${t.color}1a`, color: t.color }}
                        >
                          {t.name}
                        </span>
                      ))}
                    </div>
                  </TD>
                  <TD className="text-right font-semibold">{formatNumber(c.loyalty_points)}</TD>
                  <TD className="whitespace-nowrap text-muted-foreground">{formatDate(c.created_at)}</TD>
                </TR>
              ))}
            </TBody>
          </Table>
        )}
      </Card>
    </div>
  );
}
