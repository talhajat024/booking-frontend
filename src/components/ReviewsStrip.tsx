import { ArrowRight,Star } from "lucide-react";

const DEMO_REVIEWS = [
  {
    id: 1,
    name: "Sarah Khan",
    when: "2 days ago",
    rating: 5,
    text: "Excellent service! My home looks amazing. Highly recommended!",
  },
  {
    id: 2,
    name: "Ahmed Raza",
    when: "1 week ago",
    rating: 5,
    text: "Very professional and punctual. Will book again.",
  },
];

function initials(name: string): string {
  return name
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

export default function ReviewsStrip(){
    return(
         <section className="rounded-2xl bg-white p-6 shadow-sm">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-navy">Customer Reviews</h2>
        {/* DEMO: not functional yet */}
        <button
          type="button"
          title="Coming soon"
          className="inline-flex items-center gap-1 text-sm font-medium text-brand hover:underline"
        >
          See all reviews <ArrowRight size={14} />
        </button>
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        {DEMO_REVIEWS.map((r) => (
          <div key={r.id} className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-100 text-sm font-semibold text-brand">
              {initials(r.name)}
            </span>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-navy">{r.name}</p>
              <p className="text-xs text-slate-500">{r.when}</p>
              <div className="mt-1 flex gap-0.5">
                {Array.from({ length: r.rating }).map((_, i) => (
                  <Star
                    key={i}
                    size={14}
                    className="fill-amber-400 text-amber-400"
                  />
                ))}
              </div>
              <p className="mt-1 text-sm text-slate-600">{r.text}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
    )

}