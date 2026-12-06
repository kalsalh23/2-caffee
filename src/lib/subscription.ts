"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { supabase } from "@/lib/supabase";

export type SubRequest = {
  id: string;
  phone: string;
  name: string;
  plan_id: string;
  plan_title: string;
  period?: string;
  product_ids: string[];
  amount: number;
  start_hour: number;
  end_hour: number;
  status: string;
  created_at: string;
};

function isExpired(r: SubRequest): boolean {
  if (r.status !== "approved") return false;
  const days = r.period === "weekly" ? 7 : 30;
  return Date.now() - new Date(r.created_at).getTime() > days * 86400000;
}

export async function fetchSubRequests(): Promise<SubRequest[]> {
  const { data } = await supabase.from("settings").select("key,value").like("key", "subreq_%");
  const list = ((data as Array<{ key: string; value: SubRequest }>) ?? []).map((r) => ({ ...r.value, id: r.key }));

  for (const r of list) {
    if (isExpired(r)) {
      r.status = "expired";
      await supabase.from("settings").update({ value: { ...r } }).eq("key", r.id);
      await supabase.from("notifications").insert({ title: "انتهى اشتراكك", body: `انتهت مدة اشتراكك في ${r.plan_title}. نتشرف بتجديده`, });
    }
  }
  return list;
}

export function useFreeProductIds(): Set<string> {
  const { user } = useAuth();
  const [ids, setIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (!user) { setIds(new Set()); return; }
    let active = true;
    (async () => {
      const reqs = await fetchSubRequests();
      if (!active) return;
      const h = new Date().getHours();
      const s = new Set<string>();
      for (const r of reqs) {
        if (r.status === "approved" && r.phone === user.phone && h >= r.start_hour && h < r.end_hour) {
          (r.product_ids ?? []).forEach((id) => s.add(id));
        }
      }
      setIds(s);
    })();
    return () => { active = false; };
  }, [user]);

  return ids;
}