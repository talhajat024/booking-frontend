import { useEffect,useState } from "react";
import { api } from "../api";
import { cardImage } from "../image-url";
import { CURRENCY_SYMBOL } from "../price-units";
import { formatDate, formatTime } from "../format";
import { CalendarDays, ChevronDown, ChevronLeft, ChevronRight, Clock, DollarSign, Eye, LayoutGrid, MapPin, Search, Star } from "lucide-react";
import CancelBookingModal from "../components/CancelBookingModal";
import type { BookingStatus, OwnerBookingListItem, OwnerChart, OwnerStats } from "../types";
import StatCard from "../components/StatCard";
import RescheduleBookingModal from "../components/RescheduleBookingModal";
import { useOutletContext } from "react-router-dom";
import type { OwnerLayoutContext } from "../components/OwnerLayout";


const STATUS_LABEL: Record<BookingStatus, string> = {
  upcoming: "Upcoming",
  completed: "Completed",
  cancelled: "Cancelled",
};

const STATUS_BADGE: Record<BookingStatus, string> = {
  upcoming: "bg-blue-50 text-brand",
  completed: "bg-slate-100 text-slate-600",
  cancelled: "bg-red-50 text-red-600",
};

const TABS = ["all", "upcoming", "completed", "cancelled"] as const;
type Tab = (typeof TABS)[number];
const TAB_LABEL: Record<Tab, string> = { all: "All Bookings", ...STATUS_LABEL };
const PAGE_SIZE = 10;

export default function OwnerBookings(){

    const { refreshBadge } = useOutletContext<OwnerLayoutContext>();

    const [bookings,setBookings]= useState<OwnerBookingListItem[]>([]);
    const [loading,setLoading]= useState(true);
    const [error,setError]= useState("");
    const [query,setQuery]=useState("");
    const [tab,setTab]=useState<Tab>("all");
    const [rescheduling, setRescheduling] = useState<OwnerBookingListItem | null>(null);

    const [page,setPage]= useState(1);
    const [days,setDays] = useState(30);
    const [stats,setStats]= useState<OwnerStats | null>(null);
    const [chart, setChart] = useState<OwnerChart | null>(null);
    const [statsError, setStatsError] = useState("");

    const [detailsId, setDetailsId] = useState<number | null>(null);
    const [menuId, setMenuId] = useState<number | null>(null);
    const [cancelling, setCancelling] = useState<OwnerBookingListItem | null>(null);
    const [reloadKey, setReloadKey] = useState(0);

    useEffect(()=>{
        const controller = new AbortController();
    api<OwnerBookingListItem[]>("/bookings/owner/list", { signal: controller.signal })
      .then(setBookings)
      .catch((err) => {
        if ((err as Error).name === "AbortError") return;
        setError((err as Error).message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
    },[reloadKey])

    useEffect(() => {
        const controller = new AbortController();
        const options = { signal: controller.signal };
        setStats(null);
        setChart(null);
        setStatsError("");
        Promise.all([
          api<OwnerStats>(`/bookings/owner/stats?days=${days}`, options),
          api<OwnerChart>(`/bookings/owner/chart?days=${days}`, options),
        ])
          .then(([s, c]) => {
            setStats(s);
            setChart(c);
          })
          .catch((err) => {
            if ((err as Error).name === "AbortError") return;
            setStatsError((err as Error).message);
          });
        return () => controller.abort();
    }, [days,reloadKey]);

    const term = query.trim().toLowerCase();
    const visible = bookings.filter(
      (b) =>
        (tab === "all" || b.status === tab) &&
        `${b.serviceName} ${b.customerName} ${b.businessName}`.toLowerCase().includes(term),
    );

    const totalPages = Math.max(1,Math.ceil(visible.length/PAGE_SIZE));
    const currentPage = Math.min(page, totalPages);
    const start = (currentPage - 1) * PAGE_SIZE;
    const pageItems = visible.slice(start, start + PAGE_SIZE);

    const bookingsChange = stats?.totalBookings.change ?? null;
    const earningsChange = stats?.totalEarnings.change ?? null;
    const rating = stats?.averageRating.value ?? null;
    const ratingChange = stats?.averageRating.change ?? null;

    function count(t:Tab):number{
         return t === "all" ? bookings.length : bookings.filter((b) => b.status === t).length;
    }

    return(
        <div>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-4xl font-bold text-navy">Bookings</h1>
          <p className="mt-2 text-slate-600">Manage your incoming and past bookings.</p>
        </div>
    
        <div className="flex w-full flex-wrap items-center gap-3 sm:w-auto">
          <select
            aria-label="Stats period"
            value={days}
            onChange={(e) => setDays(Number(e.target.value))}
            className="rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm text-navy"
          >
            <option value={7}>Last 7 Days</option>
            <option value={30}>Last 30 Days</option>
            <option value={90}>Last 90 Days</option>
          </select>

          <div className="flex w-full items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 sm:w-80">
            <Search size={18} className="text-slate-500" />
            <input
              aria-label="Search bookings"
              value={query}
              onChange={(e) => { setQuery(e.target.value); setPage(1); }}
              placeholder="Search bookings..."
              className="w-full bg-transparent text-sm outline-none placeholder:text-slate-400"
            />
          </div>
        </div>
      </div>

    {statsError && <p className="mt-3 text-sm text-red-600">{statsError}</p>}

    <div className="mt-6 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard icon={CalendarDays} iconClass="bg-blue-100 text-brand" label="Total Bookings"
        value={stats ? String(stats.totalBookings.value) : "—"}
        changeText={bookingsChange === null ? null : `${Math.abs(bookingsChange)}%`}
        up={(bookingsChange ?? 0) >= 0}
        color="#2563eb" sparkId="bookings-spark-total"
        series={chart?.points.map((p) => p.bookings)} />
        
      <StatCard icon={DollarSign} iconClass="bg-blue-100 text-brand" label="Total Earnings"
        value={stats ? `${CURRENCY_SYMBOL}${stats.totalEarnings.value.toLocaleString("en-US", { maximumFractionDigits: 2 })}` : "—"}
        changeText={earningsChange === null ? null : `${Math.abs(earningsChange)}%`}
        up={(earningsChange ?? 0) >= 0}
        color="#1b9aaa" sparkId="bookings-spark-earnings"
        series={chart?.points.map((p) => p.earnings)} />

      <StatCard icon={Star} iconClass="bg-amber-100 text-amber-500" label="Average Rating"
        value={rating === null ? "—" : rating.toFixed(1)}
        changeText={ratingChange === null ? null : Math.abs(ratingChange).toFixed(1)}
        up={(ratingChange ?? 0) >= 0}
        color="#8b5cf6" sparkId="bookings-spark-rating" />

      {/* DEMO: views are not tracked yet */}
      <StatCard icon={Eye} iconClass="bg-blue-100 text-brand" label="Total Views"
        value="12.5K" changeText="18%" up
        color="#f59e0b" sparkId="bookings-spark-views" />
    </div>

      {loading && <p className="mt-6 text-slate-500">Loading bookings…</p>}
      {error && <p className="mt-6 text-red-600">{error}</p>}

      {!loading && !error && (
        <>
          <div className="mt-6 flex flex-wrap gap-2">
            {TABS.map((t) => (
              <button
                key={t}
                type="button"
                aria-pressed={tab === t}
                onClick={() => { setTab(t); setPage(1); }}
                className={
                  tab === t
                    ? "rounded-full bg-brand px-5 py-2.5 text-sm font-semibold text-white"
                    : "rounded-full bg-white px-5 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-100"
                }
              >
                {TAB_LABEL[t]} ({count(t)})
              </button>
            ))}
          </div>

          <div className="mt-4 divide-y divide-slate-100 rounded-2xl bg-white shadow-sm">
            {visible.length === 0 && (
              <p className="p-5 text-slate-500">
                {bookings.length === 0 ? "No bookings yet." : "No bookings match."}
              </p>
            )}

            {pageItems.map((b) => (
              <article key={b.id} className="flex flex-wrap items-center gap-4 p-4">
                <div className="flex h-20 w-32 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-blue-50">
                  {b.imageUrl ? (
                    <img src={cardImage(b.imageUrl)} alt="" loading="lazy" className="h-full w-full object-cover" />
                  ) : (
                    <LayoutGrid size={22} className="text-brand/40" />
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-navy">{b.serviceName}</p>
                  <p className="text-sm text-slate-600">for {b.customerName}</p>
                  <div className="mt-2 flex flex-wrap gap-4 text-sm text-slate-500">
                    <span className="inline-flex items-center gap-1.5">
                      <CalendarDays size={16} /> {formatDate(b.startTime)}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Clock size={16} /> {formatTime(b.startTime)}
                    </span>
                    {b.businessCity && (
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin size={16} /> {b.businessCity}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex flex-col items-center gap-2">
                  <span
                    className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-sm font-medium ${STATUS_BADGE[b.status]}`}
                  >
                    <span className="h-2 w-2 rounded-full bg-current" />
                    {STATUS_LABEL[b.status]}
                  </span>
                  <span className="text-lg font-bold text-navy">
                    {CURRENCY_SYMBOL}
                    {b.price.toFixed(2)}
                  </span>
                </div>

                <div className="flex gap-2">
              <button type="button" aria-expanded={detailsId === b.id}
                onClick={() => setDetailsId(detailsId === b.id ? null : b.id)}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-navy hover:border-brand">
                <Eye size={16} /> {detailsId === b.id ? "Hide Details" : "View Details"}
              </button>

              {b.status === "upcoming" && (
                <div className="relative">
                  <button type="button" aria-expanded={menuId === b.id}
                    onClick={() => setMenuId(menuId === b.id ? null : b.id)}
                    className="inline-flex items-center gap-2 rounded-xl bg-navy px-3.5 py-2 text-sm font-medium text-white">
                    Manage Booking <ChevronDown size={16} />
                  </button>
                  {menuId === b.id && (
                    <div className="absolute right-0 z-10 mt-1 w-44 rounded-xl border border-slate-200 bg-white p-1 shadow-lg">
                      {b.canReschedule && (<button type="button"
                        onClick={() => { setRescheduling(b); setMenuId(null); }}
                        className="w-full rounded-lg px-3 py-2 text-left text-sm text-navy hover:bg-slate-50">
                        Reschedule
                      </button>)}
                      <button type="button"
                        onClick={() => { setCancelling(b); setMenuId(null); }}
                        className="w-full rounded-lg px-3 py-2 text-left text-sm text-red-600 hover:bg-red-50">
                        Cancel Booking
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
            
            {detailsId === b.id && (
              <div className="w-full rounded-xl bg-surface p-4 text-sm text-slate-600">
                <p>Booking #{b.id} at {b.businessName}</p>
                <p>Customer: {b.customerName}</p>
                <p>Time: {formatTime(b.startTime)} – {formatTime(b.endTime)}</p>
                {b.cancellationReason && <p>Cancellation reason: {b.cancellationReason}</p>}
              </div>
            )}
              </article>
            ))}

            {visible.length > 0 && (
          <div className="flex items-center justify-between px-5 py-4">
            <p className="text-sm text-slate-600">
              Showing {start + 1}–{start + pageItems.length} of {visible.length} bookings
            </p>
            <div className="flex items-center gap-2">
              <button type="button" aria-label="Previous page" disabled={currentPage <= 1}
                onClick={() => setPage(currentPage - 1)}
                className="rounded-lg border border-slate-200 p-2 text-navy disabled:opacity-40">
                <ChevronLeft size={16} />
              </button>
              <span className="rounded-lg bg-brand px-3.5 py-1.5 text-sm font-semibold text-white">
                {currentPage}
              </span>
              <button type="button" aria-label="Next page" disabled={currentPage >= totalPages}
                onClick={() => setPage(currentPage + 1)}
                className="rounded-lg border border-slate-200 p-2 text-navy disabled:opacity-40">
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
          </div>
        </>
      )}

      {cancelling && (
    <CancelBookingModal
      booking={cancelling}
      reasonPlaceholder="Why are you cancelling this booking?"
      onClose={() => setCancelling(null)}
      onCancelled={() => { setCancelling(null); setReloadKey((k) => k + 1); refreshBadge();}}
    />
  )}

    {rescheduling && (
    <RescheduleBookingModal
      booking={rescheduling}
      onClose={() => setRescheduling(null)}
      onRescheduled={() => { setRescheduling(null); setReloadKey((k) => k + 1); }}
    />
  )}
    </div>
    )

}