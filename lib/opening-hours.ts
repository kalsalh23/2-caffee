import { supabase } from "@/lib/supabase";

export async function getOpeningStatus(): Promise<{ closed: boolean; message: string }> {
  try {
    const { data } = await supabase.from("settings").select("value").eq("key", "hours").maybeSingle();
    const v = (data?.value as Record<string, string>) ?? {};
    const open = v.open;
    const close = v.close;
    const message = v.message?.trim() || "المحل مغلق";
    if (!open || !close) return { closed: false, message };
    const now = new Date();
    const cur = now.getHours() * 60 + now.getMinutes();
    const [oh, om] = open.split(":").map(Number);
    const [ch, cm] = close.split(":").map(Number);
    const o = oh * 60 + om;
    const c = ch * 60 + cm;
    let closed: boolean;
    if (o < c) closed = cur < o || cur >= c;
    else closed = cur < o && cur >= c;
    return { closed, message };
  } catch {
    return { closed: false, message: "المحل مغلق" };
  }
}
