"use client";

import { useRef, useState } from "react";
import { supabase } from "@/lib/supabase";

export default function ImageUpload({
  value,
  onChange,
}: {
  value?: string;
  onChange: (url: string) => void;
}) {
  const ref = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);

  async function pick(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    setBusy(true);
    const ext = (f.name.split(".").pop() || "jpg").toLowerCase();
    const path = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
    const { error } = await supabase.storage
      .from("admin-images")
      .upload(path, f, { upsert: true, contentType: f.type });
    setBusy(false);
    if (error) {
      alert("تعذر رفع الصورة، حاول مرة أخرى");
      return;
    }
    const { data } = supabase.storage.from("admin-images").getPublicUrl(path);
    onChange(data.publicUrl);
  }

  return (
    <div className="flex items-center gap-3">
      <div className="w-16 h-16 rounded-xl bg-brand-100 border border-brand-200 flex items-center justify-center overflow-hidden shrink-0">
        {value ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={value} alt="" className="w-full h-full object-cover" />
        ) : (
          <span className="text-brand-400 text-[10px] font-bold">لا صورة</span>
        )}
      </div>
      <div className="flex-1 flex items-center gap-2 flex-wrap">
        <input ref={ref} type="file" accept="image/*" className="hidden" onChange={pick} />
        <button
          type="button"
          onClick={() => ref.current?.click()}
          disabled={busy}
          className="inline-flex items-center justify-center rounded-xl bg-brand-700 text-brand-50 font-bold text-sm px-4 py-2 active:scale-95 transition-transform disabled:opacity-50"
        >
          {busy ? "جاري الرفع..." : "اختر صورة من جهازك"}
        </button>
        {value && (
          <button
            type="button"
            onClick={() => onChange("")}
            className="inline-flex items-center justify-center rounded-xl bg-red-50 border border-red-100 text-red-600 font-bold text-sm px-4 py-2 active:scale-95 transition-transform"
          >
            إزالة
          </button>
        )}
      </div>
    </div>
  );
}