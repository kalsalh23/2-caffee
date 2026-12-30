"use client";

import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { formatPrice, orderCardClass } from "@/lib/menu-config";
import ImageUpload from "@/components/ImageUpload";
import { fetchSubRequests, SubRequest } from "@/lib/subscription";
import type { OrderRecord, OrderItemRecord, Product, Category } from "@/lib/types";

const SESSION_KEY = "twoqahwa_admin_session";
const DEFAULT_USER = "coffee";
const DEFAULT_PASS = "2coffee";

type Tab =
  | "orders" | "products" | "rewards" | "customers" | "points"
  | "notifications" | "ads" | "hero" | "settings" | "security" | "stats" | "sales" | "discounts" | "subs" | "subreq" | "levels" | "hours";

const TABS: { key: Tab; label: string }[] = [
  { key: "orders", label: "الطلبات" },
  { key: "products", label: "المنتجات" },
  { key: "rewards", label: "المكافأة" },
  { key: "customers", label: "العملاء" },
  { key: "points", label: "النقاط" },
  { key: "levels", label: "مستويات النقاط" },
  { key: "stats", label: "الإحصائيات" },
  { key: "sales", label: "المبيعات" },
  { key: "notifications", label: "الإشعارات" },
  { key: "ads", label: "الإعلانات" },
  { key: "discounts", label: "كود الخصم" },
  { key: "subs", label: "باقات الاشتراك" },
  { key: "subreq", label: "طلبات اشتراك" },
  { key: "hero", label: "الهيرو" },
  { key: "hours", label: "أوقات دوام" },
  { key: "settings", label: "الإعدادات" },
  { key: "security", label: "الأمان" },
];

const inputCls =
  "w-full rounded-xl border border-brand-200 bg-white px-3 py-2 text-sm font-semibold placeholder:text-brand-400 focus:outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100";
const btnPrimary =
  "inline-flex items-center justify-center gap-1.5 rounded-xl bg-brand-700 text-brand-50 font-bold text-sm px-4 py-2 active:scale-95 transition-transform disabled:opacity-50";
const btnGhost =
  "inline-flex items-center justify-center gap-1.5 rounded-xl bg-white border border-brand-200 text-brand-800 font-bold text-sm px-4 py-2 active:scale-95 transition-transform";
const btnDanger =
  "inline-flex items-center justify-center gap-1.5 rounded-xl bg-red-50 border border-red-100 text-red-600 font-bold text-sm px-4 py-2 active:scale-95 transition-transform";

export default function AdminPage() {
  const [authed, setAuthed] = useState(false);
  const [tab, setTab] = useState<Tab>("orders");
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    try {
      if (sessionStorage.getItem(SESSION_KEY) === "1") setAuthed(true);
    } catch {}
  }, []);

  const notify = useCallback((m: string) => {
    setToast(m);
    window.setTimeout(() => setToast(null), 2200);
  }, []);

  if (!authed) {
    return <Login onSuccess={() => setAuthed(true)} />;
  }

  return (
    <div className="min-h-screen bg-brand-50">
      <header className="sticky top-0 z-30 bg-brand-900 text-brand-50">
        <div className="mx-auto max-w-3xl px-4 h-14 flex items-center justify-between">
          <span className="font-extrabold">لوحة التحكم — قهوة 2</span>
          <button
            onClick={() => {
              try { sessionStorage.removeItem(SESSION_KEY); } catch {}
              setAuthed(false);
            }}
            className="text-xs font-bold bg-white/10 rounded-lg px-3 py-1.5"
          >
            خروج
          </button>
        </div>
      </header>

      <div className="mx-auto max-w-3xl px-3 py-3">
        <div className="flex gap-2 overflow-x-auto no-scrollbar pb-2">
          {TABS.map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`shrink-0 rounded-full px-4 py-1.5 text-sm font-bold transition-colors ${
                tab === t.key ? "bg-brand-700 text-brand-50" : "bg-white border border-brand-200 text-brand-800"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="mt-2">
          {tab === "orders" && <Orders notify={notify} />}
          {tab === "products" && <Products notify={notify} />}
          {tab === "rewards" && <Rewards notify={notify} />}
          {tab === "customers" && <Customers notify={notify} />}
          {tab === "points" && <Points notify={notify} />}
          {tab === "levels" && <PointsLevels notify={notify} />}
          {tab === "stats" && <Statistics notify={notify} />}
          {tab === "sales" && <Sales />}
          {tab === "notifications" && <Notifications notify={notify} />}
          {tab === "ads" && <Ads notify={notify} />}
          {tab === "discounts" && <Discounts notify={notify} />}
          {tab === "subs" && <Subscriptions notify={notify} />}
          {tab === "subreq" && <SubscriptionRequests notify={notify} />}
           {tab === "hero" && <Hero notify={notify} />}
           {tab === "hours" && <OpeningHours notify={notify} />}
           {tab === "settings" && <Settings notify={notify} />}
          {tab === "security" && <Security notify={notify} />}
        </div>
      </div>

      {toast && (
        <div className="fixed bottom-4 inset-x-4 max-w-sm mx-auto z-50 rounded-2xl bg-brand-900 text-brand-50 text-sm font-bold py-3 text-center shadow-xl">
          {toast}
        </div>
      )}
    </div>
  );
}

function Login({ onSuccess }: { onSuccess: () => void }) {
  const [u, setU] = useState("");
  const [p, setP] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    setLoading(true);
    let username = DEFAULT_USER;
    let password = DEFAULT_PASS;
    try {
      const { data } = await supabase.from("settings").select("value").eq("key", "admin").maybeSingle();
      if (data?.value?.username) username = data.value.username;
      if (data?.value?.password) password = data.value.password;
    } catch {}
    setLoading(false);
    if (u.trim() === username && p === password) {
      try { sessionStorage.setItem(SESSION_KEY, "1"); } catch {}
      onSuccess();
    } else {
      setErr("بيانات الدخول غير صحيحة");
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-brand-900 p-4">
      <form onSubmit={submit} className="w-full max-w-sm bg-white rounded-3xl p-6 space-y-4">
        <div className="text-center">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-brand-900 flex items-center justify-center text-3xl">☕</div>
          <h1 className="mt-3 text-xl font-extrabold text-brand-900">لوحة التحكم</h1>
          <p className="text-xs font-bold text-brand-800/60">قهوة 2 — Twoqahwa</p>
        </div>
        <div>
          <label className="block text-xs font-bold text-brand-800/70 mb-1">اسم المستخدم</label>
          <input className={inputCls} value={u} onChange={(e) => setU(e.target.value)} dir="ltr" autoComplete="username" />
        </div>
        <div>
          <label className="block text-xs font-bold text-brand-800/70 mb-1">كلمة السر</label>
          <input className={inputCls} type="password" value={p} onChange={(e) => setP(e.target.value)} dir="ltr" autoComplete="current-password" />
        </div>
        {err && <p className="text-center text-xs font-bold text-red-600 bg-red-50 rounded-lg py-2">{err}</p>}
        <button className={btnPrimary + " w-full"} disabled={loading}>{loading ? "..." : "دخول"}</button>
      </form>
    </div>
  );
}

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="bg-white border border-brand-100 rounded-2xl p-4 mb-3">
      <h2 className="font-extrabold text-brand-900 mb-3">{title}</h2>
      {children}
    </section>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-xs font-bold text-brand-800/70 mb-1.5">{label}</label>
      {children}
    </div>
  );
}

/* ---------------- Orders ---------------- */
function Orders({ notify }: { notify: (m: string) => void }) {
  const [orders, setOrders] = useState<OrderRecord[] | null>(null);
  const [items, setItems] = useState<Record<string, OrderItemRecord[]>>({});
  const [open, setOpen] = useState<string | null>(null);

  const load = useCallback(async () => {
    const { data } = await supabase.from("orders").select("*").order("created_at", { ascending: false });
    setOrders((data as OrderRecord[]) ?? []);
  }, []);
  useEffect(() => { load(); }, [load]);

  async function toggle(id: string) {
    if (open === id) { setOpen(null); return; }
    setOpen(id);
    if (!items[id]) {
      const { data } = await supabase.from("order_items").select("*").eq("order_id", id);
      setItems((p) => ({ ...p, [id]: (data as OrderItemRecord[]) ?? [] }));
    }
  }

  async function setStatus(id: string, status: string) {
    const { error } = await supabase.from("orders").update({ status }).eq("id", id);
    if (error) return notify("تعذر التحديث");
    setOrders((p) => (p ?? []).map((o) => (o.id === id ? { ...o, status: status as OrderRecord["status"] } : o)));
    notify("تم تحديث الحالة");

    // Add points when order is completed
    if (status === "ready") {
      const order = orders?.find((o) => o.id === id);
      if (order) {
        // Fetch order items with product points
        const { data: orderItems } = await supabase
          .from("order_items")
          .select("product_id, quantity")
          .eq("order_id", id);
        
        if (orderItems && orderItems.length > 0) {
          const productIds = orderItems.map((item) => item.product_id);
          const { data: products } = await supabase
            .from("products")
            .select("id, points")
            .in("id", productIds);
          
          if (products) {
            let totalPoints = 0;
            for (const item of orderItems) {
              const product = products.find((p) => p.id === item.product_id);
              if (product && product.points) {
                totalPoints += product.points * item.quantity;
              }
            }
            
            if (totalPoints > 0) {
              // Update customer points in database
              const { error: custError } = await supabase.rpc("add_customer_points", {
                p_phone: order.phone,
                p_points: totalPoints
              });
              
              if (custError) {
                console.error("Failed to add points:", custError);
              } else {
                notify(`تم إضافة ${totalPoints} نقطة للعميل`);
              }
            }
          }
        }
      }
    }
  }

  const STATUSES: OrderRecord["status"][] = ["new", "ready", "cancelled"];
  const labels: Record<string, string> = { new: "قيد المراجعة", ready: "الطلب جاهز", cancelled: "الطلب ملغى" };

  return (
    <Card title="الطلبات">
      {orders === null && <p className="text-sm text-brand-800/60">جاري التحميل...</p>}
      {orders?.length === 0 && <p className="text-sm text-brand-800/60">لا توجد طلبات</p>}
      <div className="space-y-2.5">
        {orders?.map((o) => (
          <div key={o.id} className={`${(o.order_type as string) === "reward" ? "bg-violet-50 text-violet-700 border-violet-300" : orderCardClass(o.status)} border rounded-2xl p-4 shadow-lg shadow-brand-950/20`}>
            <div className="flex items-center justify-between gap-3">
              <button onClick={() => toggle(o.id)} className="text-start flex-1 min-w-0">
                <p className="font-extrabold text-sm" dir="ltr">#{o.id.slice(0, 8).toUpperCase()}</p>
                <p className="text-xs opacity-80 font-semibold truncate">{o.customer_name} — <span dir="ltr">{o.phone}</span></p>
              </button>
              <span className="font-black text-base whitespace-nowrap">{formatPrice(Number(o.total))}</span>
            </div>
            <div className="mt-3 flex items-center gap-2">
              <span className="text-[11px] font-bold bg-black/10 rounded-lg px-2.5 py-1.5 whitespace-nowrap">
                {(o.order_type as string) === "reward" ? "مكافأة" : o.order_type === "delivery" ? "توصيل" : "استلام"}
              </span>
              <select
                value={o.status}
                onChange={(e) => setStatus(o.id, e.target.value)}
                className="flex-1 min-w-0 rounded-xl border border-black/20 bg-white text-brand-900 px-3 py-2 text-xs font-bold focus:outline-none"
              >
                {STATUSES.map((s) => <option key={s} value={s} className="text-brand-900">{labels[s]}</option>)}
              </select>
            </div>
            {open === o.id && (
              <div className="mt-3 border-t border-black/15 pt-2.5 space-y-1.5">
                {(items[o.id] ?? []).map((it) => (
                  <div key={it.id} className="flex justify-between text-xs font-semibold opacity-90">
                    <span>{it.quantity}× {it.product_name}{it.size ? ` — ${it.size}` : ""}</span>
                    <span>{formatPrice(Number(it.line_total))}</span>
                  </div>
                ))}
                {o.address && (
                  /^https?:\/\//.test(o.address) ? (
                    <a href={o.address} target="_blank" rel="noopener noreferrer" className="text-[11px] font-bold underline opacity-90">📍 الموقع</a>
                  ) : (
                    <p className="text-[11px] opacity-80">📍 {o.address}</p>
                  )
                )}
                {o.notes && <p className="text-[11px] opacity-80">📝 {o.notes}</p>}
              </div>
            )}
          </div>
        ))}
      </div>
    </Card>
  );
}

/* ---------------- Products ---------------- */
function Products({ notify }: { notify: (m: string) => void }) {
  const [products, setProducts] = useState<Product[] | null>(null);
  const [cats, setCats] = useState<Category[]>([]);
  const [form, setForm] = useState<Partial<Product>>({ name_ar: "", name_en: "", base_price: 0, category_id: "", image_url: "", is_available: true, points: 0 });
  const [editing, setEditing] = useState<string | null>(null);

  const load = useCallback(async () => {
    const [p, c] = await Promise.all([
      supabase.from("products").select("*, categories(slug)").order("sort_order"),
      supabase.from("categories").select("*").order("sort_order"),
    ]);
    setProducts((p.data as Product[]) ?? []);
    setCats((c.data as Category[]) ?? []);
  }, []);
  useEffect(() => { load(); }, [load]);

  function reset() {
    setForm({ name_ar: "", name_en: "", base_price: 0, category_id: cats[0]?.id ?? "", image_url: "", is_available: true, points: 0 });
    setEditing(null);
  }

  async function save() {
    if (!form.name_ar?.trim()) return notify("اسم المنتج مطلوب");
    const payload = {
      name_ar: form.name_ar.trim(),
      name_en: (form.name_en ?? "").trim(),
      description_ar: form.description_ar ?? "",
      base_price: Number(form.base_price) || 0,
      category_id: form.category_id,
      image_url: form.image_url || null,
      is_available: form.is_available ?? true,
      price_mode: form.price_mode ?? "drink",
      points: Number(form.points) || 0,
    };
    const { error } = editing
      ? await supabase.from("products").update(payload).eq("id", editing)
      : await supabase.from("products").insert(payload);
    if (error) return notify("تعذر الحفظ");
    notify(editing ? "تم التعديل" : "تمت الإضافة");
    reset();
    load();
  }

  async function remove(id: string) {
    if (!confirm("حذف المنتج؟")) return;
    const { error } = await supabase.from("products").delete().eq("id", id);
    if (error) return notify("تعذر الحذف");
    notify("تم الحذف");
    load();
  }

  return (
    <>
      <Card title={editing ? "تعديل منتج" : "إضافة منتج"}>
        <div className="grid grid-cols-1 gap-2">
          <Field label="اسم المنتج بالعربية">
            <input className={inputCls} placeholder="مثال: إسبريسو" value={form.name_ar ?? ""} onChange={(e) => setForm({ ...form, name_ar: e.target.value })} />
          </Field>
          <Field label="اسم المنتج بالإنجليزية">
            <input className={inputCls} placeholder="e.g. Espresso" dir="ltr" value={form.name_en ?? ""} onChange={(e) => setForm({ ...form, name_en: e.target.value })} />
          </Field>
          <Field label="السعر (ل.س)">
            <input className={inputCls} type="text" inputMode="numeric" dir="ltr" placeholder="0" value={form.base_price ? String(form.base_price) : ""} onChange={(e) => setForm({ ...form, base_price: Number(e.target.value.replace(/[^\d]/g, "")) })} />
          </Field>
          <Field label="النقاط المكتسبة من المنتج">
            <input className={inputCls} type="number" placeholder="0" value={form.points ?? 0} onChange={(e) => setForm({ ...form, points: Number(e.target.value) })} />
          </Field>
          <Field label="الفئة">
            <select className={inputCls} value={form.category_id ?? ""} onChange={(e) => setForm({ ...form, category_id: e.target.value })}>
              {cats.map((c) => <option key={c.id} value={c.id}>{c.name_ar}</option>)}
            </select>
          </Field>
          <div className="sm:col-span-2">
            <label className="block text-xs font-bold text-brand-800/70 mb-1">صورة المنتج</label>
            <ImageUpload value={form.image_url ?? ""} onChange={(u) => setForm({ ...form, image_url: u })} />
          </div>
          <label className="flex items-center gap-2 text-sm font-bold text-brand-800">
            <input type="checkbox" checked={form.is_available ?? true} onChange={(e) => setForm({ ...form, is_available: e.target.checked })} />
            متاح
          </label>
        </div>
        <div className="mt-3 flex gap-2">
          <button className={btnPrimary} onClick={save}>{editing ? "حفظ" : "إضافة"}</button>
          {editing && <button className={btnGhost} onClick={reset}>إلغاء</button>}
        </div>
      </Card>

      <Card title="المنتجات">
        {products === null && <p className="text-sm text-brand-800/60">جاري التحميل...</p>}
        <div className="space-y-2">
          {products?.map((p) => (
            <div key={p.id} className="flex items-center gap-3 border border-brand-100 rounded-xl p-2">
              <div className="w-12 h-12 rounded-lg bg-brand-100 flex items-center justify-center text-2xl overflow-hidden shrink-0">
                {p.image_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={p.image_url} alt="" className="w-full h-full object-cover" />
                ) : p.emoji}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-extrabold text-sm truncate">{p.name_ar}</p>
                <p className="text-[11px] text-brand-800/60 font-semibold">{formatPrice(Number(p.base_price))} · {p.is_available ? "متاح" : "غير متاح"}</p>
              </div>
              <button className={btnGhost} onClick={() => { setEditing(p.id); setForm(p); }}>تعديل</button>
              <button className={btnDanger} onClick={() => remove(p.id)}>حذف</button>
            </div>
          ))}
        </div>
      </Card>
    </>
  );
}

/* ---------------- Rewards ---------------- */
type Reward = { id: string; title: string; points: number; active: boolean; sort_order: number };
function Rewards({ notify }: { notify: (m: string) => void }) {
  const [rows, setRows] = useState<Reward[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [productId, setProductId] = useState("");
  const [points, setPoints] = useState(0);
  const [price, setPrice] = useState(0);
  const load = useCallback(async () => {
    const { data } = await supabase.from("rewards").select("*").order("sort_order");
    setRows((data as Reward[]) ?? []);
    const { data: prods } = await supabase.from("products").select("id,name_ar").order("name_ar");
    setProducts((prods as Product[]) ?? []);
  }, []);
  useEffect(() => { load(); }, [load]);
  async function add() {
    const prod = products.find((p) => p.id === productId);
    if (!prod) return notify("اختر منتجاً");
    await supabase.from("rewards").insert({ title: prod.name_ar, points, price, active: true, sort_order: rows.length });
    setProductId(""); setPoints(0); setPrice(0); notify("تمت الإضافة"); load();
  }
  async function toggle(r: Reward) {
    await supabase.from("rewards").update({ active: !r.active }).eq("id", r.id);
    load();
  }
  async function del(id: string) {
    if (!confirm("حذف؟")) return;
    await supabase.from("rewards").delete().eq("id", id);
    load();
  }
  return (
    <Card title="المكافآت">
      <div className="flex flex-col gap-2 mb-3">
        <Field label="المنتج المكافأة">
          <select className={inputCls} value={productId} onChange={(e) => setProductId(e.target.value)}>
            <option value="">اختر منتجاً</option>
            {products.map((p) => <option key={p.id} value={p.id}>{p.name_ar}</option>)}
          </select>
        </Field>
        <Field label="النقاط اللازمة للاستبدال">
          <input className={inputCls} type="number" placeholder="0" value={points} onChange={(e) => setPoints(Number(e.target.value))} />
        </Field>
        <Field label="سعر المكافأة (ل.س) — يُحتسب في المبيعات">
          <input className={inputCls} type="text" inputMode="numeric" dir="ltr" placeholder="0" value={price ? String(price) : ""} onChange={(e) => setPrice(Number(e.target.value.replace(/[^\d]/g, "")))} />
        </Field>
        <button className={btnPrimary} onClick={add}>إضافة</button>
      </div>
      <div className="space-y-2">
        {rows.map((r) => (
          <div key={r.id} className="flex items-center justify-between border border-brand-100 rounded-xl p-3">
            <div>
              <p className="font-bold text-sm">{r.title}</p>
              <p className="text-[11px] text-brand-800/60 font-semibold">{r.points} نقطة</p>
            </div>
            <div className="flex gap-2">
              <button className={btnGhost} onClick={() => toggle(r)}>{r.active ? "تعطيل" : "تفعيل"}</button>
              <button className={btnDanger} onClick={() => del(r.id)}>حذف</button>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}

/* ---------------- Customers + Points ---------------- */
type Cust = { phone: string; name: string; orders: number; total: number; points: number; active: boolean };
async function fetchCustomers(): Promise<Cust[]> {
  const { data: custs } = await supabase.from("customers").select("name,phone,points,active");
  const { data: orders } = await supabase.from("orders").select("phone,total");
  const stats = new Map<string, { orders: number; total: number }>();
  for (const o of (orders as Array<{ phone: string; total: number }>) ?? []) {
    const cur = stats.get(o.phone) ?? { orders: 0, total: 0 };
    cur.orders++; cur.total += Number(o.total);
    stats.set(o.phone, cur);
  }
  return ((custs as Array<{ name: string; phone: string; points: number; active: boolean }>) ?? []).map((c) => ({
    phone: c.phone,
    name: c.name,
    points: c.points ?? 0,
    active: c.active ?? true,
    orders: stats.get(c.phone)?.orders ?? 0,
    total: stats.get(c.phone)?.total ?? 0,
  }));
}

function Customers({ notify }: { notify: (m: string) => void }) {
  const [rows, setRows] = useState<Cust[] | null>(null);
  const [avatars, setAvatars] = useState<Record<string, string>>({});
  const load = useCallback(async () => {
    setRows(await fetchCustomers());
    const { data } = await supabase.from("settings").select("key,value").like("key", "avatar_%");
    const m: Record<string, string> = {};
    for (const r of (data as Array<{ key: string; value: { url?: string } }>) ?? []) m[r.key.replace("avatar_", "")] = r.value?.url ?? "";
    setAvatars(m);
  }, []);
  useEffect(() => { load(); }, [load]);

  async function setAvatar(phone: string, url: string) {
    setAvatars((p) => ({ ...p, [phone]: url }));
    await supabase.from("settings").upsert({ key: `avatar_${phone}`, value: { url } });
    notify("تم حفظ الصورة");
  }

  async function toggleActive(c: Cust) {
    const { error } = await supabase.from("customers").update({ active: !c.active }).eq("phone", c.phone);
    if (error) return notify("تعذر التحديث");
    notify(c.active ? "تم إيقاف الحساب" : "تم تفعيل الحساب");
    load();
  }
  async function remove(c: Cust) {
    if (!confirm(`حذف العميل ${c.name}؟`)) return;
    const { error } = await supabase.from("customers").delete().eq("phone", c.phone);
    if (error) return notify("تعذر الحذف");
    notify("تم الحذف");
    load();
  }

  return (
    <Card title="العملاء">
      {rows === null && <p className="text-sm text-brand-800/60">جاري التحميل...</p>}
      {rows?.length === 0 && <p className="text-sm text-brand-800/60">لا يوجد عملاء مسجلون</p>}
      <div className="space-y-2">
        {rows?.map((c) => (
          <div key={c.phone} className="border border-brand-100 rounded-xl p-3">
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="font-bold text-sm truncate">{c.name}</p>
                <p className="text-[11px] text-brand-800/60 font-semibold" dir="ltr">{c.phone}</p>
                <p className="text-[10px] text-brand-800/50 font-semibold mt-0.5">
                  {c.orders} طلب · {formatPrice(c.total)} · {c.points} نقطة
                </p>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  onClick={() => toggleActive(c)}
                  className={`text-xs font-bold rounded-lg px-2.5 py-1.5 border ${c.active ? "bg-green-50 border-green-100 text-green-700" : "bg-brand-100 border-brand-200 text-brand-700"}`}
                >
                  {c.active ? "مفعّل" : "موقوف"}
                </button>
                <button className={btnDanger} onClick={() => remove(c)}>حذف</button>
              </div>
            </div>
            <div className="mt-2">
              <ImageUpload value={avatars[c.phone] ?? ""} onChange={(u) => setAvatar(c.phone, u)} />
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}

function Points({ notify }: { notify: (m: string) => void }) {
  const [rows, setRows] = useState<Cust[] | null>(null);
  const [phone, setPhone] = useState("");
  const [amount, setAmount] = useState(0);
  const load = useCallback(async () => setRows(await fetchCustomers()), []);
  useEffect(() => { load(); }, [load]);
  async function apply() {
    if (!phone.trim()) return notify("أدخل رقم الجوال");
    const cur = rows?.find((r) => r.phone === phone.trim());
    const next = (cur?.points ?? 0) + amount;
    const { error } = await supabase.from("customers").upsert({ phone: phone.trim(), name: cur?.name ?? phone.trim(), points: next });
    if (error) return notify("تعذر الحفظ");
    notify("تم تعديل النقاط"); setAmount(0); load();
  }
  return (
    <Card title="النقاط">
      <div className="flex flex-col gap-2 mb-3">
        <Field label="رقم جوال العميل">
          <input className={inputCls} placeholder="05xxxxxxxx" dir="ltr" value={phone} onChange={(e) => setPhone(e.target.value)} />
        </Field>
        <Field label="النقاط (موجب للإضافة، سالب للخصم)">
          <input className={inputCls} type="number" placeholder="0" value={amount} onChange={(e) => setAmount(Number(e.target.value))} />
        </Field>
        <button className={btnPrimary} onClick={apply}>تطبيق</button>
      </div>
      <div className="space-y-2">
        {rows?.map((c) => (
          <div key={c.phone} className="flex items-center justify-between border border-brand-100 rounded-xl p-3">
            <div>
              <p className="font-bold text-sm">{c.name}</p>
              <p className="text-[11px] text-brand-800/60 font-semibold" dir="ltr">{c.phone}</p>
            </div>
            <span className="font-black text-brand-700">{c.points} نقطة</span>
          </div>
        ))}
      </div>
    </Card>
  );
}

/* ---------------- Discounts ---------------- */
function Discounts({ notify }: { notify: (m: string) => void }) {
  const [products, setProducts] = useState<Product[]>([]);
  const [code, setCode] = useState("");
  const [percent, setPercent] = useState(0);
  const [selected, setSelected] = useState<string[]>([]);
  const [existing, setExisting] = useState<{ id: string; code: string; percent: number; product_ids: string[] } | null>(null);

  const load = useCallback(async () => {
    const { data: prods } = await supabase.from("products").select("id,name_ar").order("name_ar");
    setProducts((prods as Product[]) ?? []);
    const { data } = await supabase.from("discounts").select("id,code,percent,product_ids").limit(1);
    const d = (data as Array<{ id: string; code: string; percent: number; product_ids: string[] }>)?.[0];
    if (d) { setExisting(d); setCode(d.code); setPercent(d.percent); setSelected(d.product_ids ?? []); }
  }, []);
  useEffect(() => { load(); }, [load]);

  function toggle(id: string) {
    setSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }

  async function save() {
    if (!code.trim()) return notify("أدخل الكود");
    const payload = { code: code.trim().toUpperCase(), percent, product_ids: selected, active: true };
    const { error } = existing
      ? await supabase.from("discounts").update(payload).eq("id", existing.id)
      : await supabase.from("discounts").insert(payload);
    if (error) return notify("تعذر الحفظ");
    notify("تم الحفظ"); load();
  }

  async function remove() {
    if (!existing) return;
    if (!confirm("حذف كود الخصم؟")) return;
    await supabase.from("discounts").delete().eq("id", existing.id);
    setExisting(null); setCode(""); setPercent(0); setSelected([]);
    notify("تم الحذف"); load();
  }

  return (
    <Card title="كود الخصم">
      <div className="space-y-2">
        <Field label="كود الخصم">
          <input className={inputCls} placeholder="مثال: COFFEE20" dir="ltr" value={code} onChange={(e) => setCode(e.target.value)} />
        </Field>
        <Field label="نسبة الخصم %">
          <input className={inputCls} type="number" placeholder="0" value={percent} onChange={(e) => setPercent(Number(e.target.value))} />
        </Field>
        <div>
          <p className="text-xs font-bold text-brand-800/70 mb-1.5">المنتجات المشمولة (يمكن اختيار عدة)</p>
          <div className="max-h-56 overflow-y-auto border border-brand-100 rounded-xl p-2 space-y-1">
            {products.map((p) => (
              <label key={p.id} className="flex items-center gap-2 text-sm font-semibold text-brand-900">
                <input type="checkbox" checked={selected.includes(p.id)} onChange={() => toggle(p.id)} />
                {p.name_ar}
              </label>
            ))}
          </div>
        </div>
        <div className="flex gap-2">
          <button className={btnPrimary} onClick={save}>حفظ</button>
          {existing && <button className={btnDanger} onClick={remove}>حذف</button>}
        </div>
      </div>
    </Card>
  );
}

/* ---------------- Subscriptions ---------------- */
type PlanRow = { id: string; title: string; time_label: string; price: number; active: boolean; image_url: string | null; product_ids: string[]; start_hour: number; end_hour: number; replacements_total_weekly: number; replacements_total_monthly: number };
function Subscriptions({ notify }: { notify: (m: string) => void }) {
  const [rows, setRows] = useState<PlanRow[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [title, setTitle] = useState("");
  const [timeLabel, setTimeLabel] = useState("");
  const [price, setPrice] = useState("");
  const [image, setImage] = useState("");
  const [startHour, setStartHour] = useState(9);
  const [endHour, setEndHour] = useState(11);
  const [replacementsWeekly, setReplacementsWeekly] = useState("");
  const [replacementsMonthly, setReplacementsMonthly] = useState("");
  const [selected, setSelected] = useState<string[]>([]);
  const [editing, setEditing] = useState<string | null>(null);
  const [discounts, setDiscounts] = useState<Record<string, { weekly: number; monthly: number }>>({});
  const load = useCallback(async () => {
    const { data } = await supabase.from("subscription_plans").select("*").order("sort_order");
    setRows((data as PlanRow[]) ?? []);
    const { data: prods } = await supabase.from("products").select("id,name_ar").order("name_ar");
    setProducts((prods as Product[]) ?? []);
    const { data: dc } = await supabase.from("settings").select("key,value").like("key", "plan_discount_%");
    const m: Record<string, { weekly: number; monthly: number }> = {};
    for (const r of (dc as Array<{ key: string; value: { weekly?: number; monthly?: number } }>) ?? []) m[r.key.replace("plan_discount_", "")] = { weekly: r.value?.weekly ?? 15, monthly: r.value?.monthly ?? 35 };
    setDiscounts(m);
  }, []);
  useEffect(() => { load(); }, [load]);
  async function setDiscount(id: string, period: "weekly" | "monthly", val: number) {
    const cur = discounts[id] ?? { weekly: 15, monthly: 35 };
    const next = { ...cur, [period]: val };
    setDiscounts((p) => ({ ...p, [id]: next }));
    await supabase.from("settings").upsert({ key: `plan_discount_${id}`, value: next });
  }
  function toggleProd(id: string) {
    setSelected((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));
  }
  function reset() {
    setEditing(null); setTitle(""); setTimeLabel(""); setPrice(""); setImage(""); setSelected([]); setStartHour(9); setEndHour(11); setReplacementsWeekly(""); setReplacementsMonthly("");
  }
  function edit(r: PlanRow) {
    setEditing(r.id); setTitle(r.title); setTimeLabel(r.time_label); setPrice(String(r.price ?? "")); setImage(r.image_url ?? ""); setSelected(r.product_ids ?? []); setStartHour(r.start_hour); setEndHour(r.end_hour); setReplacementsWeekly(String(r.replacements_total_weekly ?? "")); setReplacementsMonthly(String(r.replacements_total_monthly ?? ""));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  async function save() {
    if (!title.trim()) return notify("اسم الباقة مطلوب");
    const payload = { title: title.trim(), time_label: timeLabel.trim(), price: Number(price) || 0, image_url: image || null, product_ids: selected, start_hour: startHour, end_hour: endHour, active: true, replacements_total_weekly: Number(replacementsWeekly) || 0, replacements_total_monthly: Number(replacementsMonthly) || 0 };
    const { error } = editing
      ? await supabase.from("subscription_plans").update(payload).eq("id", editing)
      : await supabase.from("subscription_plans").insert({ ...payload, sort_order: rows.length });
    if (error) return notify("تعذر الحفظ");
    notify(editing ? "تم التعديل" : "تمت الإضافة"); reset(); load();
  }
  async function toggle(r: PlanRow) {
    await supabase.from("subscription_plans").update({ active: !r.active }).eq("id", r.id); load();
  }
  async function del(id: string) {
    if (!confirm("حذف؟")) return;
    await supabase.from("subscription_plans").delete().eq("id", id); load();
  }
  return (
    <Card title="باقات الاشتراك">
      <div className="flex flex-col gap-2 mb-3">
        <Field label="اسم الباقة">
          <input className={inputCls} placeholder="مثال: باقة الصباح" value={title} onChange={(e) => setTitle(e.target.value)} />
        </Field>
        <Field label="الفترة الزمنية (نص)">
          <input className={inputCls} placeholder="مثال: 9 - 11 صباحاً" value={timeLabel} onChange={(e) => setTimeLabel(e.target.value)} />
        </Field>
        <div className="grid grid-cols-2 gap-2">
          <Field label="من الساعة">
            <input className={inputCls} type="number" placeholder="9" value={startHour} onChange={(e) => setStartHour(Number(e.target.value))} />
          </Field>
          <Field label="إلى الساعة">
            <input className={inputCls} type="number" placeholder="11" value={endHour} onChange={(e) => setEndHour(Number(e.target.value))} />
          </Field>
        </div>
        <Field label="السعر (ل.س)">
          <input className={inputCls} type="text" inputMode="numeric" dir="ltr" placeholder="0" value={price} onChange={(e) => setPrice(e.target.value.replace(/[^\d]/g, ""))} />
        </Field>
        <Field label="استبدالات أسبوعية">
          <input className={inputCls} type="number" placeholder="0" value={replacementsWeekly} onChange={(e) => setReplacementsWeekly(e.target.value)} />
        </Field>
        <Field label="استبدالات شهرية">
          <input className={inputCls} type="number" placeholder="0" value={replacementsMonthly} onChange={(e) => setReplacementsMonthly(e.target.value)} />
        </Field>
        <div>
          <label className="block text-xs font-bold text-brand-800/70 mb-1">صورة الباقة</label>
          <ImageUpload value={image} onChange={setImage} />
        </div>
        <div>
          <p className="text-xs font-bold text-brand-800/70 mb-1.5">المنتجات المشمولة (يمكن اختيار عدة)</p>
          <div className="max-h-56 overflow-y-auto border border-brand-100 rounded-xl p-2 space-y-1">
            {products.map((p) => (
              <label key={p.id} className="flex items-center gap-2 text-sm font-semibold text-brand-900">
                <input type="checkbox" checked={selected.includes(p.id)} onChange={() => toggleProd(p.id)} />
                {p.name_ar}
              </label>
            ))}
          </div>
        </div>
        <div className="flex gap-2">
          <button className={btnPrimary} onClick={save}>{editing ? "حفظ التعديل" : "إضافة باقة"}</button>
          {editing && <button className={btnGhost} onClick={reset}>إلغاء</button>}
        </div>
      </div>
      <div className="space-y-2">
        {rows.map((r) => (
          <div key={r.id} className="border border-brand-100 rounded-2xl p-3 space-y-3">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-lg bg-brand-100 flex items-center justify-center overflow-hidden shrink-0">
                {r.image_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={r.image_url} alt="" className="w-full h-full object-cover" />
                ) : "🎁"}
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-extrabold text-sm text-brand-900 truncate">{r.title}</p>
                <p className="text-[11px] text-brand-800/60 font-semibold">{r.time_label} · {Number(r.price).toLocaleString("en-US")} ل.س · {r.product_ids?.length ?? 0} منتج · أسبوعي: {Number(r.replacements_total_weekly ?? 0)} · شهري: {Number(r.replacements_total_monthly ?? 0)} استبدال</p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <Field label="خصم أسبوعي %">
                <input className={inputCls} type="text" inputMode="numeric" dir="ltr" value={String(discounts[r.id]?.weekly ?? 15)} onChange={(e) => setDiscount(r.id, "weekly", Number(e.target.value.replace(/[^\d]/g, "")))} />
              </Field>
              <Field label="خصم شهري %">
                <input className={inputCls} type="text" inputMode="numeric" dir="ltr" value={String(discounts[r.id]?.monthly ?? 35)} onChange={(e) => setDiscount(r.id, "monthly", Number(e.target.value.replace(/[^\d]/g, "")))} />
              </Field>
            </div>
            <div className="flex flex-col gap-2">
              <button className={btnPrimary} onClick={() => edit(r)}>تعديل</button>
              <div className="grid grid-cols-2 gap-2">
                <button className={btnGhost} onClick={() => toggle(r)}>{r.active ? "تعطيل" : "تفعيل"}</button>
                <button className={btnDanger} onClick={() => del(r.id)}>حذف</button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}

/* ---------------- Subscription Requests ---------------- */
function SubscriptionRequests({ notify }: { notify: (m: string) => void }) {
  const [rows, setRows] = useState<SubRequest[]>([]);
  const load = useCallback(async () => {
    const all = await fetchSubRequests();
    setRows(all.sort((a, b) => (a.created_at < b.created_at ? 1 : -1)));
  }, []);
  useEffect(() => { load(); }, [load]);
  async function setStatus(id: string, status: string) {
    const cur = rows.find((r) => r.id === id);
    if (!cur) return;
    const { error } = await supabase.from("settings").update({ value: { ...cur, status } }).eq("key", id);
    if (error) return notify("تعذر التحديث");
    notify("تم التحديث"); load();
  }
  const colors: Record<string, string> = { pending: "bg-amber-50 text-amber-700 border-amber-200", approved: "bg-green-50 text-green-700 border-green-200", rejected: "bg-red-50 text-red-600 border-red-200" };
  const labels: Record<string, string> = { pending: "قيد المراجعة", approved: "موافق", rejected: "مرفوض" };
  return (
    <Card title="طلبات اشتراك">
      {rows.length === 0 && <p className="text-sm text-brand-800/60 font-bold text-center py-3">لا توجد طلبات اشتراك</p>}
      <div className="space-y-2">
        {rows.map((r) => (
          <div key={r.id} className={`border rounded-xl p-3 ${colors[r.status] ?? "bg-white border-brand-100"}`}>
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="font-extrabold text-sm truncate">{r.name || r.phone}</p>
                <p className="text-[11px] font-semibold opacity-80" dir="ltr">{r.phone} · {r.plan_title}</p>
                <p className="text-[11px] font-semibold opacity-70">{r.product_ids?.length ?? 0} منتج · {Number(r.amount).toLocaleString("en-US")} ل.س</p>
              </div>
              <span className="text-[11px] font-black shrink-0">{labels[r.status]}</span>
            </div>
            {r.status === "pending" && (
              <div className="mt-2 flex gap-2">
                <button onClick={() => setStatus(r.id, "approved")} className="rounded-lg bg-green-600 text-white font-bold text-xs px-3 py-1.5">موافقة</button>
                <button onClick={() => setStatus(r.id, "rejected")} className="rounded-lg bg-red-500 text-white font-bold text-xs px-3 py-1.5">رفض</button>
              </div>
            )}
          </div>
        ))}
      </div>
    </Card>
  );
}

/* ---------------- Points Levels ---------------- */
type Level = { name: string; points: number; rewards: string[] };
function PointsLevels({ notify }: { notify: (m: string) => void }) {
  const [levels, setLevels] = useState<Level[]>([]);
  const load = useCallback(async () => {
    const { data } = await supabase.from("settings").select("value").eq("key", "points_levels").maybeSingle();
    const lv = (data?.value as { levels?: Level[] })?.levels;
    setLevels(lv && lv.length ? lv : [{ name: "vip1", points: 0, rewards: ["50 نقطة"] }]);
  }, []);
  useEffect(() => { load(); }, [load]);

  function upd(i: number, patch: Partial<Level>) {
    setLevels((p) => p.map((l, idx) => (idx === i ? { ...l, ...patch } : l)));
  }
  async function save() {
    const { error } = await supabase.from("settings").upsert({ key: "points_levels", value: { levels } });
    if (error) return notify("تعذر الحفظ");
    notify("تم الحفظ");
  }

  return (
    <Card title="مستويات النقاط">
      <div className="space-y-3">
        {levels.map((l, i) => (
          <div key={i} className="border border-brand-100 rounded-2xl p-3 space-y-2">
            <div className="grid grid-cols-2 gap-2">
              <Field label="اسم المستوى">
                <input className={inputCls} placeholder="vip1" value={l.name} onChange={(e) => upd(i, { name: e.target.value })} />
              </Field>
              <Field label="عدد النقاط">
                <input className={inputCls} type="text" inputMode="numeric" dir="ltr" placeholder="0" value={String(l.points)} onChange={(e) => upd(i, { points: Number(e.target.value.replace(/[^\d]/g, "")) })} />
              </Field>
            </div>
            <Field label="المكافآت (كل مكافأة في سطر)">
              <textarea className={inputCls + " h-20"} value={l.rewards.join("\n")} onChange={(e) => upd(i, { rewards: e.target.value.split("\n") })} />
            </Field>
            <button className={btnDanger} onClick={() => setLevels((p) => p.filter((_, idx) => idx !== i))}>حذف المستوى</button>
          </div>
        ))}
        <div className="flex gap-2">
          <button className={btnGhost} onClick={() => setLevels((p) => [...p, { name: "", points: 0, rewards: [] }])}>إضافة مستوى</button>
          <button className={btnPrimary} onClick={save}>حفظ</button>
        </div>
      </div>
    </Card>
  );
}

/* ---------------- Statistics ---------------- */
function Statistics({ notify }: { notify: (m: string) => void }) {
  const [row, setRow] = useState<{ orders: number; visits: number; rewards: number } | null>(null);
  const today = new Date().toISOString().slice(0, 10);
  const load = useCallback(async () => {
    const { data } = await supabase.from("site_stats").select("orders,visits,rewards").eq("day", today).maybeSingle();
    setRow({ orders: data?.orders ?? 0, visits: data?.visits ?? 0, rewards: data?.rewards ?? 0 });
  }, [today]);
  useEffect(() => { load(); }, [load]);
  async function reset() {
    if (!confirm("تصفير إحصائيات اليوم؟ (المبيعات لن تتأثر)")) return;
    await supabase.from("site_stats").upsert({ day: today, orders: 0, visits: 0, rewards: 0, updated_at: new Date().toISOString() });
    notify("تم التصفير"); load();
  }
  const stats = [
    { label: "الطلبات", value: row?.orders ?? 0, color: "bg-brand-100 text-brand-700" },
    { label: "الزيارات", value: row?.visits ?? 0, color: "bg-amber-50 text-amber-600" },
    { label: "المكافآت", value: row?.rewards ?? 0, color: "bg-green-50 text-green-700" },
  ];
  return (
    <Card title="إحصائيات اليوم">
      <p className="text-[11px] font-bold text-brand-800/50 mb-3">{today}</p>
      <div className="grid grid-cols-3 gap-2">
        {stats.map((s) => (
          <div key={s.label} className={`rounded-2xl p-4 text-center ${s.color}`}>
            <p className="text-2xl font-black leading-none">{s.value}</p>
            <p className="mt-1 text-[11px] font-bold">{s.label}</p>
          </div>
        ))}
      </div>
      <button className={btnDanger + " mt-3"} onClick={reset}>تصفير يومي</button>
    </Card>
  );
}

/* ---------------- Sales ---------------- */
type Sale = { id: string; amount: number; type: string; ref: string | null; created_at: string };
function Sales() {
  const [rows, setRows] = useState<Sale[]>([]);
  const [period, setPeriod] = useState<"day" | "week" | "month">("day");
  const [type, setType] = useState<"all" | "order" | "reward">("all");
  const load = useCallback(async () => {
    let q = supabase.from("sales").select("*").order("created_at", { ascending: false });
    if (type !== "all") q = q.eq("type", type);
    const { data } = await q;
    const now = new Date();
    const from = new Date(now);
    if (period === "day") from.setHours(0, 0, 0, 0);
    else if (period === "week") from.setDate(now.getDate() - 7);
    else from.setMonth(now.getMonth() - 1);
    setRows(((data as Sale[]) ?? []).filter((r) => new Date(r.created_at) >= from));
  }, [period, type]);
  useEffect(() => { load(); }, [load]);
  const total = rows.reduce((s, r) => s + Number(r.amount), 0);
  return (
    <Card title="المبيعات">
      <div className="flex flex-col gap-2 mb-3">
        <Field label="الفترة">
          <select className={inputCls} value={period} onChange={(e) => setPeriod(e.target.value as "day" | "week" | "month")}>
            <option value="day">يوم</option>
            <option value="week">أسبوع</option>
            <option value="month">شهر</option>
          </select>
        </Field>
        <Field label="نوع المبيعات">
          <select className={inputCls} value={type} onChange={(e) => setType(e.target.value as "all" | "order" | "reward")}>
            <option value="all">الكل</option>
            <option value="order">الطلبات</option>
            <option value="reward">المكافآت فقط</option>
          </select>
        </Field>
      </div>
      <div className="rounded-2xl bg-[#3b2a20] text-brand-50 p-4 mb-3 flex items-center justify-between">
        <span className="font-bold text-sm">الإجمالي</span>
        <span className="font-black text-xl">{formatPrice(total)}</span>
      </div>
      <div className="space-y-1.5 max-h-72 overflow-y-auto">
        {rows.length === 0 && <p className="text-sm text-brand-800/60 font-bold text-center py-3">لا توجد مبيعات</p>}
        {rows.map((r) => (
          <div key={r.id} className="flex items-center justify-between border border-brand-100 rounded-xl p-2.5">
            <div>
              <p className="text-xs font-bold text-brand-900">{r.type === "reward" ? "مكافأة" : "طلب"}</p>
              <p className="text-[10px] text-brand-800/50 font-semibold">
                {new Intl.DateTimeFormat("ar-EG-u-nu-latn", { dateStyle: "medium", timeStyle: "short" }).format(new Date(r.created_at))}
              </p>
            </div>
            <span className="font-black text-brand-700 text-sm">{formatPrice(Number(r.amount))}</span>
          </div>
        ))}
      </div>
    </Card>
  );
}

/* ---------------- Notifications ---------------- */
type Notif = { id: string; title: string; body: string; created_at: string };
function Notifications({ notify }: { notify: (m: string) => void }) {
  const [rows, setRows] = useState<Notif[]>([]);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const load = useCallback(async () => {
    const { data } = await supabase.from("notifications").select("*").order("created_at", { ascending: false });
    setRows((data as Notif[]) ?? []);
  }, []);
  useEffect(() => { load(); }, [load]);
  async function add() {
    if (!title.trim()) return notify("العنوان مطلوب");
    await supabase.from("notifications").insert({ title: title.trim(), body: body.trim() || null });
    setTitle(""); setBody(""); notify("تمت الإضافة"); load();
  }
  async function del(id: string) { await supabase.from("notifications").delete().eq("id", id); load(); }
  return (
    <Card title="الإشعارات">
      <div className="space-y-2 mb-3">
        <Field label="عنوان الإشعار">
          <input className={inputCls} placeholder="مثال: عرض جديد" value={title} onChange={(e) => setTitle(e.target.value)} />
        </Field>
        <Field label="نص الإشعار">
          <textarea className={inputCls} placeholder="تفاصيل الإشعار" value={body} onChange={(e) => setBody(e.target.value)} />
        </Field>
        <button className={btnPrimary} onClick={add}>إضافة إشعار</button>
      </div>
      <div className="space-y-2">
        {rows.map((n) => (
          <div key={n.id} className="flex items-start justify-between border border-brand-100 rounded-xl p-3">
            <div>
              <p className="font-bold text-sm">{n.title}</p>
              {n.body && <p className="text-xs text-brand-800/60">{n.body}</p>}
            </div>
            <button className={btnDanger} onClick={() => del(n.id)}>حذف</button>
          </div>
        ))}
      </div>
    </Card>
  );
}

/* ---------------- Ads ---------------- */
type Ad = { id: string; title: string; image_url: string; link: string; active: boolean; sort_order: number };
function Ads({ notify }: { notify: (m: string) => void }) {
  const [rows, setRows] = useState<Ad[]>([]);
  const [title, setTitle] = useState("");
  const [image, setImage] = useState("");
  const [link, setLink] = useState("");
  const [desc, setDesc] = useState("");
  const [details, setDetails] = useState("");
  const load = useCallback(async () => {
    const { data } = await supabase.from("ads").select("*").order("sort_order");
    setRows((data as Ad[]) ?? []);
  }, []);
  useEffect(() => { load(); }, [load]);
  async function add() {
    const { data: ins } = await supabase.from("ads").insert({ title: title.trim(), image_url: image.trim(), link: link.trim(), active: true, sort_order: rows.length }).select("id").maybeSingle();
    if (ins?.id) await supabase.from("settings").upsert({ key: `ad_text_${ins.id}`, value: { desc: desc.trim(), details: details.trim() } });
    setTitle(""); setImage(""); setLink(""); setDesc(""); setDetails(""); notify("تمت الإضافة"); load();
  }
  async function toggle(a: Ad) { await supabase.from("ads").update({ active: !a.active }).eq("id", a.id); load(); }
  async function del(id: string) { if (!confirm("حذف؟")) return; await supabase.from("ads").delete().eq("id", id); load(); }
  return (
    <Card title="الإعلانات">
      <div className="space-y-2 mb-3">
        <Field label="عنوان الإعلان">
          <input className={inputCls} placeholder="مثال: عرض الصيف" value={title} onChange={(e) => setTitle(e.target.value)} />
        </Field>
        <div>
          <label className="block text-xs font-bold text-brand-800/70 mb-1">صورة الإعلان</label>
          <ImageUpload value={image} onChange={setImage} />
        </div>
        <Field label="الوصف (يظهر داخل الإعلان)">
          <input className={inputCls} placeholder="وصف مختصر" value={desc} onChange={(e) => setDesc(e.target.value)} />
        </Field>
        <Field label="التفاصيل (اختياري)">
          <textarea className={inputCls + " h-16"} placeholder="تفاصيل إضافية" value={details} onChange={(e) => setDetails(e.target.value)} />
        </Field>
        <Field label="الرابط عند الضغط (اختياري)">
          <input className={inputCls} placeholder="https://..." dir="ltr" value={link} onChange={(e) => setLink(e.target.value)} />
        </Field>
        <button className={btnPrimary} onClick={add}>إضافة إعلان</button>
      </div>
      <div className="space-y-2">
        {rows.map((a) => (
          <div key={a.id} className="flex items-center justify-between border border-brand-100 rounded-xl p-3">
            <div>
              <p className="font-bold text-sm">{a.title || "إعلان"}</p>
              <p className="text-[11px] text-brand-800/60 font-semibold">{a.active ? "مفعّل" : "معطّل"}</p>
            </div>
            <div className="flex gap-2">
              <button className={btnGhost} onClick={() => toggle(a)}>{a.active ? "تعطيل" : "تفعيل"}</button>
              <button className={btnDanger} onClick={() => del(a.id)}>حذف</button>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}

/* ---------------- Settings (key-value) ---------------- */
function useSetting(key: string) {
  const [value, setValue] = useState<Record<string, string>>({});
  const load = useCallback(async () => {
    const { data } = await supabase.from("settings").select("value").eq("key", key).maybeSingle();
    setValue((data?.value as Record<string, string>) ?? {});
  }, [key]);
  useEffect(() => { load(); }, [load]);
  async function save(v: Record<string, string>) {
    const { error } = await supabase.from("settings").upsert({ key, value: v, updated_at: new Date().toISOString() });
    return !error;
  }
  return { value, setValue, save, reload: load };
}

function Hero({ notify }: { notify: (m: string) => void }) {
  const { value, setValue, save } = useSetting("hero");
  const mediaType = value.media_type ?? "image";
  async function submit() {
    if (await save(value)) notify("تم الحفظ"); else notify("تعذر الحفظ");
  }
  return (
    <Card title="الهيرو (البانر الرئيسي)">
      <div className="space-y-2">
        <Field label="العنوان الرئيسي">
          <input className={inputCls} placeholder="أهلاً بيكم في 2 قهوة" value={value.title ?? ""} onChange={(e) => setValue({ ...value, title: e.target.value })} />
        </Field>
        <Field label="العنوان الفرعي">
          <input className={inputCls} placeholder="قهوة مختصة في حماة" value={value.subtitle ?? ""} onChange={(e) => setValue({ ...value, subtitle: e.target.value })} />
        </Field>
        <Field label="نص الزر">
          <input className={inputCls} placeholder="اطلب الآن" value={value.cta ?? ""} onChange={(e) => setValue({ ...value, cta: e.target.value })} />
        </Field>
        <Field label="نوع الوسيلة">
          <select className={inputCls} value={mediaType} onChange={(e) => setValue({ ...value, media_type: e.target.value as "image" | "video" })}>
            <option value="image">صورة</option>
            <option value="video">فيديو</option>
          </select>
        </Field>
        <div>
          <label className="block text-xs font-bold text-brand-800/70 mb-1">
            {mediaType === "video" ? "فيديو الخلفية (اختياري)" : "صورة الخلفية (اختيارية)"}
          </label>
          {mediaType === "video" ? (
            <ImageUpload accept="video/mp4,video/webm,video/ogg,video/quicktime" label="اختر فيديو من جهازك" value={value.video ?? ""} onChange={(u) => setValue({ ...value, video: u })} />
          ) : (
            <ImageUpload value={value.image} onChange={(u) => setValue({ ...value, image: u })} />
          )}
        </div>
        <label className="flex items-center gap-2 text-sm font-bold text-brand-800/70">
          <input type="checkbox" checked={value.hideText === "true"} onChange={(e) => setValue({ ...value, hideText: e.target.checked ? "true" : "false" })} />
          إخفاء النص عن الشاشة الرئيسية
        </label>
        <button className={btnPrimary} onClick={submit}>حفظ</button>
      </div>
    </Card>
  );
}

function Settings({ notify }: { notify: (m: string) => void }) {
  const { value, setValue, save } = useSetting("general");
  async function submit() {
    if (await save(value)) notify("تم الحفظ"); else notify("تعذر الحفظ");
  }
  const fields: { k: string; label: string }[] = [
    { k: "name", label: "اسم المحل" },
    { k: "phone", label: "الهاتف" },
    { k: "address", label: "العنوان" },
    { k: "instagram", label: "انستغرام" },
    { k: "hours", label: "ساعات العمل" },
  ];
  return (
    <Card title="الإعدادات العامة">
      <div className="space-y-2">
        {fields.map((f) => (
          <Field key={f.k} label={f.label}>
            <input className={inputCls} placeholder={f.label} value={value[f.k] ?? ""} onChange={(e) => setValue({ ...value, [f.k]: e.target.value })} />
          </Field>
        ))}
        <button className={btnPrimary} onClick={submit}>حفظ</button>
      </div>
    </Card>
  );
}

function OpeningHours({ notify }: { notify: (m: string) => void }) {
  const { value, setValue, save } = useSetting("hours");
  async function submit() {
    if (await save(value)) notify("تم الحفظ"); else notify("تعذر الحفظ");
  }
  return (
    <Card title="أوقات دوام المحل">
      <div className="space-y-2">
        <Field label="وقت الافتتاح">
          <input className={inputCls} type="time" value={value.open ?? ""} onChange={(e) => setValue({ ...value, open: e.target.value })} />
        </Field>
        <Field label="وقت الإغلاق">
          <input className={inputCls} type="time" value={value.close ?? ""} onChange={(e) => setValue({ ...value, close: e.target.value })} />
        </Field>
        <Field label="رسالة الإغلاق (تظهر للزبون)">
          <input className={inputCls} placeholder="المحل مغلق" value={value.message ?? ""} onChange={(e) => setValue({ ...value, message: e.target.value })} />
        </Field>
        <button className={btnPrimary} onClick={submit}>حفظ</button>
      </div>
    </Card>
  );
}

function Security({ notify }: { notify: (m: string) => void }) {
  const { value, save } = useSetting("admin");
  const [u, setU] = useState(value.username ?? "coffee");
  const [p, setP] = useState("");
  const [p2, setP2] = useState("");
  useEffect(() => { setU(value.username ?? "coffee"); }, [value.username]);
  async function submit() {
    if (!u.trim()) return notify("اسم المستخدم مطلوب");
    if (!p) return notify("أدخل كلمة السر الجديدة");
    if (p !== p2) return notify("كلمتا السر غير متطابقتين");
    if (await save({ username: u.trim(), password: p })) { notify("تم التحديث"); setP(""); setP2(""); }
    else notify("تعذر الحفظ");
  }
  return (
    <Card title="الأمان وتغيير كلمة السر">
      <div className="space-y-2">
        <Field label="اسم المستخدم">
          <input className={inputCls} placeholder="coffee" dir="ltr" value={u} onChange={(e) => setU(e.target.value)} />
        </Field>
        <Field label="كلمة السر الجديدة">
          <input className={inputCls} type="password" placeholder="••••••" dir="ltr" value={p} onChange={(e) => setP(e.target.value)} />
        </Field>
        <Field label="تأكيد كلمة السر">
          <input className={inputCls} type="password" placeholder="••••••" dir="ltr" value={p2} onChange={(e) => setP2(e.target.value)} />
        </Field>
        <button className={btnPrimary} onClick={submit}>تحديث</button>
      </div>
    </Card>
  );
}
