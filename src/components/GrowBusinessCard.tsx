import { ArrowRight, ChartNoAxesColumn } from "lucide-react";

function ShopIllustration() {
  return (
    <svg viewBox="0 0 200 150" className="h-full w-full" aria-hidden="true">
      <rect x="0" y="140" width="200" height="4" rx="2" fill="#bfdbfe" />

      {/* awning */}
      <path d="M30 40h120l10 30H20z" fill="#ffffff" />
      <path
        d="M30 40h24l-4 30H20zM78 40h24l2 30H76zM126 40h24l10 30h-30z"
        fill="#2563eb"
      />
      <rect x="26" y="30" width="128" height="10" rx="3" fill="#0b2a5b" />

      {/* shop body */}
      <rect x="30" y="70" width="120" height="70" fill="#ffffff" />
      <rect x="44" y="84" width="34" height="56" rx="3" fill="#2563eb" />
      <rect
        x="92"
        y="84"
        width="44"
        height="34"
        rx="3"
        fill="#dbeafe"
        stroke="#2563eb"
        strokeWidth="3"
      />

      {/* tree */}
      <rect x="172" y="112" width="4" height="28" rx="2" fill="#93c5fd" />
      <ellipse cx="174" cy="100" rx="12" ry="20" fill="#1b9aaa" />
    </svg>
  );
}

export default function GrowBusinessCard() {
  return (
    <section className="relative overflow-hidden rounded-2xl bg-linear-to-br from-blue-50 to-blue-100 p-6 shadow-sm">
      <div className="relative max-w-xs xl:pr-36">
        <ChartNoAxesColumn size={36} className="text-brand" />
        <h2 className="mt-3 text-2xl font-bold text-navy">
          Grow Your Business
        </h2>
        <p className="mt-2 text-sm text-slate-600">
          Upgrade your plan to unlock more features and reach more customers.
        </p>

        {/* DEMO: there are no plans or payments */}
        <button
          type="button"
          title="Coming soon"
          className="mt-4 inline-flex items-center gap-2 rounded-lg bg-navy px-5 py-2.5 text-sm font-semibold text-white hover:bg-navy/90"
        >
          Upgrade Plan <ArrowRight size={16} />
        </button>
      </div>

      <div className="pointer-events-none absolute bottom-0 right-4 hidden h-36 w-40 xl:block">
        <ShopIllustration />
      </div>
    </section>
  );
}
