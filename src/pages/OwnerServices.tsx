import { useEffect,useState } from "react";
import { Box, CalendarDays, ChevronLeft, ChevronRight, Ellipsis, Eye, LayoutGrid, Pencil, Plus, Search, Star } from "lucide-react";
import { api } from "../api";
import { cardImage } from "../image-url";
import { PRICE_UNIT_LABELS,CURRENCY_SYMBOL } from "../price-units";
import { CATEGORY_ICONS } from "../category-icons";
import { CATEGORY_LABELS } from "../categories";
import type { BusinessCategory } from "../categories";
import type { OwnerBusiness, OwnerChart, OwnerService, OwnerStats, ServiceStatus } from "../types";
import StatCard from "../components/StatCard";
import AddServiceModal from "../components/AddServiceModal";

const CATEGORY_BADGE:Record<BusinessCategory,string>={
    home: "bg-blue-50 text-brand",
    professional: "bg-slate-100 text-slate-700",
    creative: "bg-violet-50 text-violet-600",
    health: "bg-rose-50 text-rose-600",
    education: "bg-emerald-50 text-emerald-700",
    events: "bg-amber-50 text-amber-700",
    other: "bg-slate-100 text-slate-600",
}

const STATUS_LABEL: Record<ServiceStatus, string> = {
  active: "Active",
  draft: "Draft",
  inactive: "Inactive",
};

const STATUS_BADGE: Record<ServiceStatus, string> = {
  active: "bg-emerald-50 text-emerald-700",
  draft: "bg-indigo-50 text-indigo-700",
  inactive: "bg-slate-100 text-slate-600",
};

const ACTION_CLASS =
  "inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-navy disabled:cursor-not-allowed disabled:opacity-60";

const PAGE_SIZE = 10;
const TABS = ["all", "active", "draft", "inactive"] as const;
type Tab = (typeof TABS)[number];
const TAB_LABEL: Record<Tab, string> = { all: "All", ...STATUS_LABEL };

export default function OwnerServices(){

    const [businesses, setBusinesses]= useState<OwnerBusiness[]>([]);
    const [businessId, setBusinessId] = useState<number | null>(null);
    const [services, setServices] = useState<OwnerService[]>([]);
    const [loading,setLoading]= useState(true);
    const [error,setError]=useState("");
    const [adding, setAdding] = useState(false);
    const [editing, setEditing] = useState<OwnerService | null>(null);

    const [stats, setStats] = useState<OwnerStats | null>(null);
    const [chart, setChart] = useState<OwnerChart | null>(null);
    const [statsError, setStatsError] = useState("");
    
   useEffect(() => {
     if (businessId === null) return;
     const controller = new AbortController();
     const options = { signal: controller.signal };
     const query = `days=30&businessId=${businessId}`;
    
     setStats(null);
     setChart(null);
     setStatsError("");
    
     Promise.all([
       api<OwnerStats>(`/bookings/owner/stats?${query}`, options),
       api<OwnerChart>(`/bookings/owner/chart?${query}`, options),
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
    }, [businessId]);

    useEffect(()=>{
        const controller = new AbortController();
        api<OwnerBusiness[]>("/businesses/mine", { signal: controller.signal })
        .then((list)=>{
            setBusinesses(list);
            if (list.length > 0) setBusinessId(list[0].id);
            else setLoading(false);
        })
        .catch((err)=>{
            if((err as Error).name === "AbortError") return;
            setError((err as Error).message);
            setLoading(false);
        });
        return ()=> controller.abort();
    },[]);

    useEffect(() => {
    if (businessId === null) return;
    const controller = new AbortController();
    setLoading(true);
    setError("");

    api<OwnerService[]>(`/businesses/${businessId}/services/manage`, {
      signal: controller.signal,
    })
      .then(setServices)
      .catch((err) => {
        if ((err as Error).name === "AbortError") return;
        setError((err as Error).message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
    }, [businessId]);

    const business = businesses.find((b) => b.id === businessId);

    const [query, setQuery] = useState("");
    const [tab, setTab] = useState<Tab>("all");
    const [page, setPage] = useState(1);

    const term = query.trim().toLowerCase();
    const filtered = services.filter(
      (s) => (tab === "all" || s.status === tab) && s.name.toLowerCase().includes(term),
    );

    const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
    const currentPage = Math.min(page, totalPages);
    const start = (currentPage - 1) * PAGE_SIZE;
    const visible = filtered.slice(start, start + PAGE_SIZE);

    const monthAgo = Date.now() - 30 * 24 * 60 * 60 * 1000;
    const newCount = services.filter(
      (s) => new Date(s.createdAt.replace(" ", "T")).getTime() >= monthAgo,
    ).length;
    const bookingsChange = stats?.totalBookings.change ?? null;
    const rating = stats?.averageRating.value ?? null;
    const ratingChange = stats?.averageRating.change ?? null;

    return (
        <div>
            <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                    <h1 className="text-4xl font-bold text-navy">My Services</h1>
                    <p className="mt-2 text-slate-600">
                      Manage your services and keep them up to date.
                    </p>
                </div>

                <div className="flex items-center gap-3">
                  {businesses.length > 1 && (
                  <select
                    aria-label="Business"
                    value={businessId ?? ""}
                    onChange={(e) => setBusinessId(Number(e.target.value))}
                    className="rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-navy"
                  >
                    {businesses.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.name}
                      </option>
                    ))}
                  </select>
                )}  
                <button
                  type="button"
                  disabled={!business}
                  onClick={() => setAdding(true)}
                  className="inline-flex items-center gap-2 rounded-lg bg-navy px-5 py-3 text-sm font-semibold text-white disabled:opacity-60"
                >
                  <Plus size={18} /> Add New Service
                </button>
                </div>
            </div>

            {loading && <p className="mt-6 text-slate-500">Loading services…</p>}
            {error && <p className="mt-6 text-red-600">{error}</p>}
            {!loading && !error && businesses.length === 0 && (
              <p className="mt-6 text-slate-500">You don't have a business yet.</p>
            )}
          

            {statsError && <p className="mt-6 text-sm text-red-600">{statsError}</p>}
            {!loading && !error && business && (
              <div className="mt-6 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard icon={Box} iconClass="bg-blue-100 text-brand" label="Total Services"
                  value={String(services.length)}
                  changeText={newCount > 0 ? `${newCount} new` : null} up
                  color="#2563eb" sparkId="services-spark-total" />
                <StatCard icon={CalendarDays} iconClass="bg-blue-100 text-brand" label="Total Bookings"
                  value={stats ? String(stats.totalBookings.value) : "—"}
                  changeText={bookingsChange === null ? null : `${Math.abs(bookingsChange)}%`}
                  up={(bookingsChange ?? 0) >= 0}
                  color="#1b9aaa" sparkId="services-spark-bookings"
                  series={chart?.points.map((p) => p.bookings)} />
                <StatCard icon={Star} iconClass="bg-amber-100 text-amber-500" label="Average Rating"
                  value={rating === null ? "—" : rating.toFixed(1)}
                  changeText={ratingChange === null ? null : Math.abs(ratingChange).toFixed(1)}
                  up={(ratingChange ?? 0) >= 0}
                  color="#8b5cf6" sparkId="services-spark-rating" />
                {/* DEMO: views are not tracked yet */}
                <StatCard icon={Eye} iconClass="bg-blue-100 text-brand" label="Total Views"
                  value="12.5K" changeText="18%" up
                  color="#f59e0b" sparkId="services-spark-views" />
              </div>
            )}

              {!loading && !error && business && services.length === 0 && (
              <p className="mt-6 text-slate-500">No services yet.</p>
            )}

            {!loading && !error && business && services.length > 0 && (
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
            <div className="flex w-full max-w-xl items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3">
              <Search size={18} className="text-slate-500" />
              <input
                aria-label="Search your services"
                value={query}
                onChange={(e) => { setQuery(e.target.value); setPage(1); }}
                placeholder="Search your services..."
                className="w-full bg-transparent text-sm outline-none placeholder:text-slate-400"
              />
            </div>
            <div className="flex gap-2">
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
                  {TAB_LABEL[t]}
                </button>
              ))}
            </div>
          </div>
        )}

            {!loading && !error && business && services.length > 0 && (
        <div className="mt-6 overflow-x-auto rounded-2xl bg-white shadow-sm">
          <table className="w-full min-w-180 text-left">
            <thead className="border-b border-slate-200 text-sm text-slate-600">
              <tr>
                <th className="px-5 py-4 font-semibold">Service</th>
                <th className="px-5 py-4 font-semibold">Category</th>
                <th className="px-5 py-4 font-semibold">Price</th>
                <th className="px-5 py-4 font-semibold">Status</th>
                <th className="w-px whitespace-nowrap px-5 py-4 font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {visible.map((s) => {
                const Icon = CATEGORY_ICONS[business.category];
                return (
                  <tr key={s.id}>
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-4">
                        <div className="flex h-16 w-28 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-blue-50">
                          {s.imageUrl ? (
                            <img
                              src={cardImage(s.imageUrl)}
                              alt=""
                              loading="lazy"
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <LayoutGrid size={22} className="text-brand/40" />
                          )}
                        </div>
                        <div className="max-w-xs">
                          <p className="font-semibold text-navy">{s.name}</p>
                          {s.description && (
                            <p className="mt-1 line-clamp-2 text-sm text-slate-500">{s.description}</p>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3">
                      <span
                        className={`inline-flex items-center gap-2 whitespace-nowrap rounded-full px-3 py-1.5 text-sm font-medium ${CATEGORY_BADGE[business.category]}`}
                      >
                        <Icon size={16} /> {CATEGORY_LABELS[business.category]}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-5 py-3 text-sm text-slate-600">
                      <span className="text-lg font-bold text-navy">
                        {CURRENCY_SYMBOL}
                        {s.price}
                      </span>{" "}
                      {PRICE_UNIT_LABELS[s.priceUnit]}
                    </td>
                    <td className="px-5 py-3">
                      <span
                        className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-sm font-medium ${STATUS_BADGE[s.status]}`}
                      >
                        <span className="h-2 w-2 rounded-full bg-current" />
                        {STATUS_LABEL[s.status]}
                      </span>
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex gap-2">
                        {/* <button type="button" disabled className={ACTION_CLASS}>
                          <Pencil size={16} /> Edit
                        </button> */}
                        <button type="button" onClick={() => setEditing(s)} className={`${ACTION_CLASS} hover:border-brand`}>
                          <Pencil size={16} /> Edit
                        </button>
                        <button type="button" disabled className={ACTION_CLASS}>
                          <Eye size={16} /> View
                        </button>
                        <button type="button" disabled aria-label="More actions" className={ACTION_CLASS}>
                          <Ellipsis size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
                  <div className="flex items-center justify-between border-t border-slate-200 px-5 py-4">
          <p className="text-sm text-slate-600">
            {filtered.length === 0
              ? "No services match."
              : `Showing ${start + 1}–${start + visible.length} of ${filtered.length} services`}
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
        </div>
      )}

        {(adding || editing) && business && (
        <AddServiceModal
          businessId={business.id}
          service={editing ?? undefined}
          onClose={() => { setAdding(false); setEditing(null); }}
          onSaved={(saved) => {
            setServices((list) =>
              editing ? list.map((s) => (s.id === saved.id ? saved : s)) : [...list, saved],
            );
            setAdding(false);
            setEditing(null);
          }}
        />
      )}
        </div>

    )
}
