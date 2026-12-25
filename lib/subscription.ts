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
  replacements_total: number;
  replacements_used: number;
};

function isExpired(r: SubRequest): boolean {
  if (r.status !== "approved") return false;
  const days = r.period === "weekly" ? 7 : 30;
  return Date.now() - new Date(r.created_at).getTime() > days * 86400000;
}

export function remainingDuration(r: SubRequest): { days: number; hours: number } {
  if (r.status !== "approved") return { days: 0, hours: 0 };
  const totalMs = (r.period === "weekly" ? 7 : 30) * 86400000;
  const left = totalMs - (Date.now() - new Date(r.created_at).getTime());
  if (left <= 0) return { days: 0, hours: 0 };
  const days = Math.floor(left / 86400000);
  const hours = Math.floor((left % 86400000) / 3600000);
  return { days, hours };
}

export function hasReplacementsRemaining(r: SubRequest): boolean {
  const total = Number(r.replacements_total ?? 0);
  if (total <= 0) return true;
  return Number(r.replacements_used ?? 0) < total;
}

export function replacementProgress(r: SubRequest): { used: number; total: number; pct: number } {
  const total = Number(r.replacements_total ?? 0);
  const used = Number(r.replacements_used ?? 0);
  const pct = total <= 0 ? 0 : Math.min(100, Math.round((used / total) * 100));
  return { used, total, pct };
}

export async function fetchSubRequests(): Promise<SubRequest[]> {
  const { data } = await supabase.from("settings").select("key,value").like("key", "subreq_%");
  const list = ((data as Array<{ key: string; value: SubRequest }>) ?? []).map((r) => ({ ...r.value, id: r.key, replacements_total: r.value.replacements_total ?? 0, replacements_used: r.value.replacements_used ?? 0 }));

  for (const r of list) {
    if (isExpired(r)) {
      r.status = "expired";
      await supabase.from("settings").update({ value: { ...r } }).eq("key", r.id);
      await supabase.from("notifications").insert({ title: "انتهى اشتراكك", body: `انتهت مدة اشتراكك في ${r.plan_title}. نتشرف بتجديده`, });
    }
  }
  return list;
}

export async function deductReplacement(phone: string, productId: string): Promise<boolean> {
  const reqs = await fetchSubRequests();
  const h = new Date().getHours();
  const target = reqs.find((r) =>
    r.status === "approved" &&
    r.phone === phone &&
    (r.product_ids ?? []).includes(productId) &&
    h >= r.start_hour &&
    h < r.end_hour &&
    hasReplacementsRemaining(r)
  );
  if (!target) return false;
  target.replacements_used = Number(target.replacements_used ?? 0) + 1;
  const { error } = await supabase.from("settings").update({ value: { ...target } }).eq("key", target.id);
  return !error;
}

export type MyReward = { id: string; title: string; product_id: string; status: string; created_at: string };

export async function getLevels(): Promise<Array<{ name: string; points: number }>> {
  const { data } = await supabase.from("settings").select("value").eq("key", "points_levels").maybeSingle();
  return ((data?.value as { levels?: Array<{ name: string; points: number }> } | null)?.levels ?? []).sort((a, b) => a.points - b.points);
}

export async function getLevelIndex(phone: string): Promise<number> {
  const { data } = await supabase.from("settings").select("value").eq("key", `level_${phone}`).maybeSingle();
  return (data?.value as { idx?: number } | null)?.idx ?? 0;
}

export async function awardPointsLevel(phone: string, earned: number): Promise<number> {
  const levels = await getLevels();
  const idx = await getLevelIndex(phone);
  const { data: c } = await supabase.from("customers").select("points").eq("phone", phone).maybeSingle();
  let pts = ((c as { points: number } | null)?.points ?? 0) + earned;
  let ni = idx;
  while (ni < levels.length - 1 && pts >= levels[ni + 1].points) {
    pts -= levels[ni + 1].points;
    ni++;
  }
  await supabase.from("customers").update({ points: pts }).eq("phone", phone);
  await supabase.from("settings").upsert({ key: `level_${phone}`, value: { idx: ni } });
  return pts;
}

export async function levelName(phone: string): Promise<string> {
  const levels = await getLevels();
  const idx = await getLevelIndex(phone);
  return levels[idx]?.name ?? levels[0]?.name ?? "vip1";
}

export async function fetchMyRewards(phone: string): Promise<MyReward[]> {
  const { data } = await supabase.from("settings").select("value").eq("key", `myrewards_${phone}`).maybeSingle();
  return (data?.value as { items?: MyReward[] } | null)?.items ?? [];
}

export async function addMyReward(phone: string, r: MyReward): Promise<void> {
  const items = await fetchMyRewards(phone);
  items.unshift(r);
  await supabase.from("settings").upsert({ key: `myrewards_${phone}`, value: { items } });
}

export async function setMyRewardStatus(phone: string, id: string, status: string): Promise<void> {
  const items = await fetchMyRewards(phone);
  const it = items.find((x) => x.id === id);
  if (it) it.status = status;
  await supabase.from("settings").upsert({ key: `myrewards_${phone}`, value: { items } });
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
        if (r.status === "approved" && r.phone === user.phone && h >= r.start_hour && h < r.end_hour && hasReplacementsRemaining(r)) {
          (r.product_ids ?? []).forEach((id) => s.add(id));
        }
      }
      setIds(s);
    })();
    return () => { active = false; };
  }, [user]);

  return ids;
}