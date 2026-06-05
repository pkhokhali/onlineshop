"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";

import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Label } from "@/components/ui/input";
import { PageLoader } from "@/components/ui/misc";
import { useToast } from "@/components/ui/toast";
import { api, extractError } from "@/lib/api";
import { useAuth } from "@/lib/auth";

interface BusinessProfile {
  id: number;
  name: string;
  email: string;
  phone: string;
  address: string;
  pan_number: string;
  vat_rate: string;
  is_vat_registered: boolean;
  currency: string;
  invoice_prefix: string;
  allow_backorders: boolean;
  low_stock_threshold: number;
}

export default function SettingsPage() {
  const qc = useQueryClient();
  const { toast } = useToast();
  const { can } = useAuth();
  const editable = can("business.manage");
  const [form, setForm] = useState<Partial<BusinessProfile>>({});

  const { data, isLoading } = useQuery({
    queryKey: ["business-profile"],
    queryFn: async () => (await api.get<BusinessProfile>("/core/business-profile/")).data,
  });

  useEffect(() => {
    if (data) setForm(data);
  }, [data]);

  const mutation = useMutation({
    mutationFn: async () => (await api.patch("/core/business-profile/", form)).data,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["business-profile"] });
      toast("Settings saved.", "success");
    },
    onError: (err) => toast(extractError(err), "error"),
  });

  if (isLoading) return <PageLoader />;

  const set = (key: keyof BusinessProfile, value: string | boolean) =>
    setForm((f) => ({ ...f, [key]: value }));

  return (
    <div className="max-w-3xl">
      <PageHeader title="Business settings" description="Profile, tax and invoicing configuration." />

      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Business profile</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <Label>Business name</Label>
              <Input value={form.name ?? ""} disabled={!editable} onChange={(e) => set("name", e.target.value)} />
            </div>
            <div>
              <Label>Email</Label>
              <Input value={form.email ?? ""} disabled={!editable} onChange={(e) => set("email", e.target.value)} />
            </div>
            <div>
              <Label>Phone</Label>
              <Input value={form.phone ?? ""} disabled={!editable} onChange={(e) => set("phone", e.target.value)} />
            </div>
            <div className="sm:col-span-2">
              <Label>Address</Label>
              <Input value={form.address ?? ""} disabled={!editable} onChange={(e) => set("address", e.target.value)} />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Tax & invoicing</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <Label>PAN / VAT number</Label>
              <Input value={form.pan_number ?? ""} disabled={!editable} onChange={(e) => set("pan_number", e.target.value)} />
            </div>
            <div>
              <Label>VAT rate (%)</Label>
              <Input
                type="number"
                value={form.vat_rate ?? ""}
                disabled={!editable}
                onChange={(e) => set("vat_rate", e.target.value)}
              />
            </div>
            <div>
              <Label>Invoice prefix</Label>
              <Input
                value={form.invoice_prefix ?? ""}
                disabled={!editable}
                onChange={(e) => set("invoice_prefix", e.target.value)}
              />
            </div>
            <div>
              <Label>Low stock threshold</Label>
              <Input
                type="number"
                value={form.low_stock_threshold ?? ""}
                disabled={!editable}
                onChange={(e) => set("low_stock_threshold", e.target.value)}
              />
            </div>
          </CardContent>
        </Card>

        {editable && (
          <div className="flex justify-end">
            <Button loading={mutation.isPending} onClick={() => mutation.mutate()}>
              Save changes
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
