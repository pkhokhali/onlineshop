"use client";

import { useQuery } from "@tanstack/react-query";
import { ShieldCheck } from "lucide-react";

import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Avatar, EmptyState, Skeleton } from "@/components/ui/misc";
import { TBody, TD, TH, THead, TR, Table } from "@/components/ui/table";
import { api } from "@/lib/api";
import type { Paginated, User } from "@/lib/types";
import { formatDate, titleCase } from "@/lib/utils";

export default function StaffPage() {
  const { data, isLoading } = useQuery({
    queryKey: ["staff"],
    queryFn: async () => (await api.get<Paginated<User>>("/auth/staff/")).data,
  });

  const staff = data?.results ?? [];

  return (
    <div>
      <PageHeader title="Staff & Roles" description="Team members and their access levels." />
      <Card>
        {isLoading ? (
          <div className="space-y-3 p-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-12 w-full" />
            ))}
          </div>
        ) : staff.length === 0 ? (
          <EmptyState icon={ShieldCheck} title="No staff members" />
        ) : (
          <Table>
            <THead>
              <TR>
                <TH>Member</TH>
                <TH>Email</TH>
                <TH>Role</TH>
                <TH>Status</TH>
                <TH>Joined</TH>
              </TR>
            </THead>
            <TBody>
              {staff.map((u) => (
                <TR key={u.id}>
                  <TD>
                    <div className="flex items-center gap-3">
                      <Avatar name={u.full_name} src={u.avatar} />
                      <span className="font-medium">{u.full_name}</span>
                    </div>
                  </TD>
                  <TD className="text-muted-foreground">{u.email}</TD>
                  <TD>
                    <Badge className="bg-accent text-accent-foreground">{titleCase(u.role)}</Badge>
                  </TD>
                  <TD>
                    {u.is_active ? (
                      <span className="text-xs font-medium text-emerald-600">Active</span>
                    ) : (
                      <span className="text-xs font-medium text-muted-foreground">Inactive</span>
                    )}
                  </TD>
                  <TD className="whitespace-nowrap text-muted-foreground">{formatDate(u.date_joined)}</TD>
                </TR>
              ))}
            </TBody>
          </Table>
        )}
      </Card>
    </div>
  );
}
