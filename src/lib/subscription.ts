"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { supabase } from "@/lib/supabase";

type Plan = { product_ids: string[]; start_hour: number; end_hour: number };
type Row = { status: string; subscription_plans: Plan | Plan[] | null };

export function useFreeProductIds(): Set<string> {
  const { user } = useAuth();
  const [ids, setIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (!user) { setIds(new Set()); return; }
    let active = true;
    (async () => {
      const { data } = await supabase
        .from("subscription_requests")
        .select("status,subscription_plans(product_ids,start_hour,end_hour)")
        .eq("phone", user.phone)
        .eq("status", "approved");
      if (!active) return;
      const h = new Date().getHours();
      const s = new Set<string>();
      for (const r of (data as unknown as Row[]) ?? []) {
        const p = Array.isArray(r.subscription_plans) ? r.subscription_plans[0] : r.subscription_plans;
        if (p && h >= p.start_hour && h < p.end_hour) {
          (p.product_ids ?? []).forEach((id) => s.add(id));
        }
      }
      setIds(s);
    })();
    return () => { active = false; };
  }, [user]);

  return ids;
}