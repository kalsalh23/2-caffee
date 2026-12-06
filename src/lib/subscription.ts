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
  product_ids: string[];
  amount: number;
  period?: string;
  start_hour: number;
  end_hour: number;
  status: string;
  created_at: string;
};

export async function fetchSubRequests(): Promise<SubRequest[]> {
  const { data } = await supabase.from("settings").select("key,value").like("key", "subreq_%");
  return ((data as Array<{ key: string; value: SubRequest }>) ?? []).map((r) => ({ ...r.value, id: r.key }));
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