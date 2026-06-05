"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

import { useAuth } from "@/lib/auth";
import { PageLoader } from "@/components/ui/misc";

export default function Home() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;
    if (!user) router.replace("/login");
    else if (user.role === "customer") router.replace("/store");
    else router.replace("/dashboard");
  }, [user, loading, router]);

  return <PageLoader />;
}
