import { useState,useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowRight,LayoutGrid } from "lucide-react";
import { api } from "../api";
import { cardImage } from "../image-url";
import type { OwnerTopService } from "../types";

export default function TopServices({days}:{days:number}){
    const [items, setItems] = useState<OwnerTopService[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError("");

    api<OwnerTopService[]>(`/bookings/owner/top-services?days=${days}`, {
      signal: controller.signal,
    })
      .then(setItems)
      .catch((err) => {
        if ((err as Error).name === "AbortError") return;
        setError((err as Error).message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [days]);

  const max = Math.max(1, ...items.map((s) => s.bookings));
  return (
     <section className="rounded-2xl bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-navy">Top Services</h2>
        <Link
          to="/owner/services"
          className="inline-flex items-center gap-1 text-sm font-medium text-brand hover:underline"
        >
          View All <ArrowRight size={14} />
        </Link>
      </div>

      {loading && <div className="h-40 animate-pulse rounded-xl bg-surface" />}
      {error && <p className="text-sm text-red-600">{error}</p>}
      {!loading && !error && items.length === 0 && (
        <p className="py-10 text-center text-sm text-slate-500">
          No bookings in this period yet.
        </p>
      )}

      {!loading && !error && (
        <ul className="space-y-4">
          {items.map((s, i) => (
            <li key={s.id} className="flex items-center gap-3">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-slate-100 text-xs font-semibold text-navy">
                {i + 1}
              </span>

              <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-linear-to-br from-blue-50 to-blue-100">
                {s.imageUrl ? (
                  <img
                    src={cardImage(s.imageUrl)}
                    alt=""
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <LayoutGrid size={18} className="text-brand/40" />
                )}
              </div>

              <div className="min-w-0 flex-1 sm:w-48 sm:flex-none">
                <p className="truncate text-sm font-semibold text-navy">
                  {s.name}
                </p>
                <p className="text-xs text-slate-500">
                  {s.bookings} {s.bookings === 1 ? "booking" : "bookings"}
                </p>
              </div>

             <div className="hidden flex-1 items-center gap-3 sm:flex">
                  <div className="h-2 flex-1 rounded-full bg-slate-100">
                    <div
                      className="h-2 rounded-full bg-brand"
                      style={{ width: `${(s.bookings / max) * 100}%` }}
                    />
                  </div>
                  <span className="w-24 shrink-0 text-right text-xs text-slate-500">
                    {s.bookings} {s.bookings === 1 ? "booking" : "bookings"}
                  </span>
                </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  )

}