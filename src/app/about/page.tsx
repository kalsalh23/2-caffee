"use client";

import { useRouter } from "next/navigation";
import { ArrowLeftIcon, InfoIcon, MapPinIcon, ClockIcon, PhoneIcon, InstagramIcon, UserIcon } from "@/components/icons";

export default function AboutPage() {
  const router = useRouter();

  return (
    <main className="mx-auto max-w-lg px-4 pb-24">
      <div className="mt-2 flex items-center gap-2">
        <button
          onClick={() => router.back()}
          className="w-10 h-10 rounded-2xl bg-white shadow-sm shadow-brand-950/5 border border-brand-100 flex items-center justify-center text-brand-800 active:scale-95 transition-transform"
          aria-label="رجوع"
        >
          <ArrowLeftIcon className="w-5 h-5" />
        </button>
        <h1 className="text-lg font-extrabold">عن المحل</h1>
      </div>

      <section className="mt-4 rounded-3xl bg-gradient-to-bl from-brand-900 via-brand-800 to-brand-600 text-cream p-6 relative overflow-hidden">
        <div className="absolute -bottom-10 -left-10 w-40 h-40 rounded-full bg-white/5" />
        <p className="text-brand-200 text-xs font-bold">قهوة مختصة — حماة</p>
        <h2 className="text-2xl font-extrabold mt-1.5 leading-snug">قهوة 2</h2>
        <p className="text-sm text-brand-100/80 mt-2 font-bold leading-relaxed">
          قهوة مختصة ومشروبات وحلويات في قلب حماة، نقدّم لكم تجربة قهوة مميزة من أجود المحامص المختصة.
        </p>
      </section>

      <section className="mt-4 bg-white border border-brand-100 rounded-3xl p-5 space-y-4">
        <h2 className="font-black text-sm flex items-center gap-2">
          <InfoIcon className="w-4 h-4 text-brand-700" />
          معلومات عامة
        </h2>
        <p className="text-sm leading-relaxed text-brand-900/80 font-medium">
          قهوة 2 (Twoqahwa) — مقهى متخصص بالقهوة المختصة والمشروبات الباردة والساخنة والحلويات الطازجة.
          نحرص على جودة التحضير وسرعة الخدمة، مع إمكانية الاستلام من الفرع أو التوصيل إلى باب بيتك.
        </p>
        <div className="space-y-2.5 text-sm font-semibold text-brand-900/80">
          <div className="flex items-start gap-2.5">
            <MapPinIcon className="w-4 h-4 text-brand-600 mt-0.5 shrink-0" />
            <span>حماة — مقابل القلعة، أول مدخل المدينة | دوار التأمينات</span>
          </div>
          <div className="flex items-start gap-2.5">
            <ClockIcon className="w-4 h-4 text-brand-600 mt-0.5 shrink-0" />
            <span>يومياً من 9 صباحاً حتى 11 مساءً</span>
          </div>
          <a href="tel:0986740110" className="flex items-center gap-2.5">
            <PhoneIcon className="w-4 h-4 text-brand-600 shrink-0" />
            <span dir="ltr">0986740110</span>
          </a>
          <a href="https://instagram.com/two.qahwa" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2.5">
            <InstagramIcon className="w-4 h-4 text-brand-600 shrink-0" />
            <span dir="ltr">@two.qahwa</span>
          </a>
        </div>
      </section>

      <section className="mt-4 bg-white border border-brand-100 rounded-3xl p-5 space-y-3">
        <h2 className="font-black text-sm flex items-center gap-2">
          <UserIcon className="w-4 h-4 text-brand-700" />
          مطورو التطبيق
        </h2>
        <div className="space-y-2.5">
          <div className="flex items-center gap-3 p-3 rounded-2xl bg-brand-50 border border-brand-100">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-brand-600 to-brand-800 flex items-center justify-center text-brand-50 font-extrabold">
              ق
            </div>
                <div>
                  <p className="font-extrabold text-sm text-brand-900">قصي مهند الصالح</p>
                  <p className="text-[11px] text-brand-800/60 font-semibold">مطور التطبيق</p>
                  <a href="tel:0952639157" className="text-[11px] font-bold text-brand-700" dir="ltr">0952639157</a>
                </div>
          </div>
          <div className="flex items-center gap-3 p-3 rounded-2xl bg-brand-50 border border-brand-100">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-brand-600 to-brand-800 flex items-center justify-center text-brand-50 font-extrabold">
              ب
            </div>
                <div>
                  <p className="font-extrabold text-sm text-brand-900">براء علي دهبية</p>
                  <p className="text-[11px] text-brand-800/60 font-semibold">مطورة التطبيق</p>
                  <a href="tel:0966333006" className="text-[11px] font-bold text-brand-700" dir="ltr">0966333006</a>
                </div>
          </div>
        </div>
      </section>

      <p className="mt-6 text-center text-[11px] font-semibold text-brand-800/50">
        قهوة 2 © {new Date().getFullYear()} — جميع الحقوق محفوظة
      </p>
    </main>
  );
}
