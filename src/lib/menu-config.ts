import { Extra, SizeOption } from "./types";

export const DELIVERY_FEE = 25000;
export const CURRENCY = "ل.س";

export const SIZES: Record<string, SizeOption[]> = {
  drink: [
    { id: "S", label: "صغير", delta: 0 },
    { id: "M", label: "وسط", delta: 5000 },
    { id: "L", label: "كبير", delta: 10000 },
  ],
  beans: [
    { id: "250", label: "250 غرام", delta: 0 },
    { id: "500", label: "500 غرام", delta: 60000 },
    { id: "1000", label: "كيلو غرام", delta: 110000 },
  ],
  dessert: [],
};

const EXTRAS_BY_CATEGORY: Record<string, Extra[]> = {};

export function extrasFor(categorySlug?: string | null): Extra[] {
  if (!categorySlug) return [];
  return EXTRAS_BY_CATEGORY[categorySlug] ?? [];
}

export function orderCardClass(status: string): string {
  if (status === "completed") return "bg-green-50 text-green-800 border-green-200";
  if (status === "cancelled") return "bg-red-50 text-red-700 border-red-200";
  return "bg-[#f3ece2] text-brand-900 border-[#e4d6c3]";
}

export function sizesFor(priceMode: string): SizeOption[] {
  return SIZES[priceMode] ?? [];
}

export function formatPrice(n: number): string {
  // الأرقام تُعرض بأسلوب منيو المحل (بدون الصفرين الأخيرين): 25000 -> 250
  const v = Math.round((Number(n) || 0) / 100);
  return v.toLocaleString("en-US") + " " + CURRENCY;
}

const STORAGE_BASE =
  (process.env.NEXT_PUBLIC_SUPABASE_URL ?? "") + "/storage/v1/object/public/menu/";

const MQ_BASE =
  "https://mqstsxuscqbxnyejhixk.supabase.co/storage/v1/object/public/images/products/";

const CATEGORY_IMAGES: Record<string, string> = {
  hot: MQ_BASE + "1794951406936-dw0jet.jpg",
  iced: MQ_BASE + "1795809909331-e7kg9y.jpg",
  "iced-matcha": MQ_BASE + "1795072244890-a45rrv.jpg",
  v60: MQ_BASE + "1795045356994-x4fqey.jpg",
  mojito: MQ_BASE + "1795073537388-rucsud.jpg",
  juices: MQ_BASE + "1795255746804-7yqnw7.jpg",
  milkshake: MQ_BASE + "1794955772442-19sdg4.jpg",
  frappuccino: MQ_BASE + "1795784644908-35fu2q.jpg",
  smoothie: MQ_BASE + "1794955343509-r7nxsk.jpg",
  "iced-blends": MQ_BASE + "1795460828798-z6h49s.jpg",
  "iced-tea": MQ_BASE + "1795082360560-x74qkn.jpg",
  cheesecake: MQ_BASE + "1795043481005-yiwfwz.jpg",
  desserts: MQ_BASE + "1795858681180-4kypaj.jpg",
  gaufre: MQ_BASE + "1795040472561-re08sa.jpg",
  waffle: MQ_BASE + "1795783866109-zm8y6v.jpg",
  pancake: MQ_BASE + "1795038189389-xmdt1s.jpg",
  crepe: MQ_BASE + "1795039870220-wcq2bc.jpg",
  "ice-cream": MQ_BASE + "1795853384982-8ryqq5.jpg",
};

export function categoryImage(slug: string): string | undefined {
  return CATEGORY_IMAGES[slug];
}

export function storageImage(name: string): string {
  return STORAGE_BASE + name;
}
