import { useEffect,useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight,CalendarDays } from "lucide-react";
import { api } from "../api";
import { cardImage } from "../image-url";
import { timeAgo } from "../format";
import type { BookingStatus,OwnerRecentBookings } from "../types";


const STATUS_LABEL:Record<BookingStatus,string>={
    upcoming:"Upcoming",
    completed:"Completed",
    cancelled:"Cancelled",
};

const STATUS_BADGE : Record<BookingStatus,string>={
    upcoming: "bg-blue-50 text-brand",
  completed: "bg-slate-100 text-slate-600",
  cancelled: "bg-red-50 text-red-600",
};

export default function RecentBookings() {

    const [items,setItems] = useState<OwnerRecentBookings[]>([]);
    const [loading,setLoading]=useState(true);
    const [error,setError]= useState("");

    useEffect(()=>{
        const controller = new AbortController();
        api<OwnerRecentBookings[]>("/bookings/owner/recent", {
      signal: controller.signal,
    }).then(setItems)
    .catch((err)=> {
        if((err as Error).name === "AbortError") return;
        setError((err as Error).message);
    })
    .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    
      return ()=> controller.abort();
    },[]);

    return (
        <section className="rounded-2xl bg-white p-5 shadow-sm">
            <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-navy">Recent Bookings</h2>
            <Link
              to="/owner/bookings"
              className="inline-flex items-center gap-1 text-sm font-medium text-brand hover:underline"
            >
              View All <ArrowRight size={14} />
            </Link>
            </div>

            {loading && <div className="h-64 animate-pulse rounded-xl bg-surface" />}
            {error && <p className="text-sm text-red-600">{error}</p>}
            {!loading && !error && items.length === 0 && (
              <p className="py-10 text-center text-sm text-slate-500">
                No bookings yet.
              </p>
            )}

            <ul>
            {items.map((b) => (
          <li key={b.id} className="flex items-center gap-3 py-3">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-linear-to-br from-blue-50 to-blue-100">
              {b.imageUrl ? (
                <img
                  src={cardImage(b.imageUrl)}
                  alt=""
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
              ) : (
                <CalendarDays size={20} className="text-brand/40" />
              )}
            </div>

            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-navy">
                {b.serviceName}
              </p>
              <p className="truncate text-xs text-slate-500">
                {b.customerName}
              </p>
            </div>

            <div className="flex shrink-0 flex-col items-end gap-1">
              <span className="text-xs text-slate-500">
                {timeAgo(b.secondsAgo)}
              </span>
              <span
                className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${STATUS_BADGE[b.status]}`}
              >
                {STATUS_LABEL[b.status]}
              </span>
            </div>
          </li>
        ))}
      </ul>
        </section>
    )
}
