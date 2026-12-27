import { useState } from "react";
import { Check } from "lucide-react";
import ReviewsList from "./ReviewsList";
import ReviewSummaryCard from "./ReviewSummaryCard";

const TABS = ["about", "features", "reviews", "faq"] as const;
type Tab = (typeof TABS)[number];

type Props = {serviceId:number,reviewCount:number};

const ABOUT_POINTS = [
    "Deep cleaning and regular cleaning options",
  "Eco-friendly and safe cleaning products",
  "Experienced and background-checked staff",
  "Flexible scheduling to fit your needs",
];

const FAQS = [
  {
    q: "Can I cancel or reschedule?",
    a: "Yes, you can cancel from My Bookings before your appointment.",
  },
  {
    q: "Do I need to be at home?",
    a: "That depends on the provider. Check with them after booking.",
  },
];

export default function ServiceTabs({serviceId,reviewCount}:Props){

    const [tab,setTab] = useState<Tab>("about");

    const labels:Record<Tab,string>={
        about:'About Service',
        features:'Features',
        reviews: `Reviews (${reviewCount})`,
        faq: "FAQ",
    };

    return(
        <section className="rounded-2xl bg-white shadow-sm">
            <div role="tablist" className="flex gap-6 overflow-x-auto border-b border-slate-200 px-6">
            {TABS.map((t) => (
          <button
            key={t}
            type="button"
            role="tab"
            aria-selected={tab === t}
            onClick={() => setTab(t)}
            className={
              tab === t
                ? "whitespace-nowrap border-b-2 border-brand py-4 text-sm font-semibold text-brand"
                : "whitespace-nowrap border-b-2 border-transparent py-4 text-sm font-medium text-slate-500 hover:text-navy"
            }
          >
            {labels[t]}
          </button>
        ))}
            </div>

        {/* DEMO: all tab content is static until services have real descriptions, features, reviews and FAQs */}
        <div className="p-6">
            {tab === "about" && (
          <div>
            <p className="text-sm text-slate-600">
              Professional and reliable service from a trusted local provider.
              Book a time that suits you and get things done without the
              hassle.
            </p>
            <ul className="mt-4 space-y-2">
              {ABOUT_POINTS.map((p) => (
                <li key={p} className="flex items-center gap-3 text-sm text-navy">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand text-white">
                    <Check size={12} />
                  </span>
                  {p}
                </li>
              ))}
            </ul>
          </div>
        )}

        {tab === "features" && (
          <ul className="space-y-2">
            {ABOUT_POINTS.map((p) => (
              <li key={p} className="flex items-center gap-3 text-sm text-navy">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal text-white">
                  <Check size={12} />
                </span>
                {p}
              </li>
            ))}
          </ul>
        )}

       
               {tab === "reviews" && (
          <>
            <ReviewSummaryCard serviceId={serviceId} />
            <ReviewsList serviceId={serviceId} />
          </>
        )}

        {tab === "faq" && (
          <dl className="space-y-4">
            {FAQS.map(({ q, a }) => (
              <div key={q}>
                <dt className="text-sm font-semibold text-navy">{q}</dt>
                <dd className="mt-1 text-sm text-slate-600">{a}</dd>
              </div>
            ))}
          </dl>
        )}

        </div>
        </section>

    )
}