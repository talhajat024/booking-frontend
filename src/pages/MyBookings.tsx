import { useEffect, useState } from "react";
import { Link,useSearchParams } from "react-router-dom";
import { api } from "../api";
import BookingsSidebar from "../components/BookingsSidebar";
import type { BookingFilter } from "../components/BookingsSidebar";
import MyBookingCard from "../components/MyBookingCard";
import CancelBookingModal from "../components/CancelBookingModal";
import ReviewModal from "../components/ReviewModal";
import RescheduleBookingModal from "../components/RescheduleBookingModal";
import type { Booking, BookingListItem } from "../types";

const FILTERS: BookingFilter[] = ["all", "upcoming", "completed", "cancelled"];

const SORT_OPTIONS = [
  { value: "newest", label: "Newest First" },
  { value: "oldest", label: "Oldest First" },
] as const;

export default function MyBookings() {

  const [params,setParams] = useSearchParams();
  const filter = FILTERS.find((f) => f === params.get("status")) ?? "all";

  const [cancelling,setCancelling] = useState<BookingListItem | null>(null);
  const [rescheduling, setRescheduling] = useState<BookingListItem | null>(null);
  const [reviewing, setReviewing] = useState<BookingListItem | null>(null);
  const [notice,setNotice] = useState("");

  const sort = SORT_OPTIONS.find((o) => o.value === params.get("sort"))?.value ?? "newest";
  
  const [bookings, setBookings] = useState<BookingListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError("");

    api<BookingListItem[]>("/bookings/mine", { signal: controller.signal })
      .then(setBookings)
      .catch((err) => {
        if ((err as Error).name === "AbortError") return;
        setError((err as Error).message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, []);

  const counts: Record<BookingFilter, number> = {
    all: bookings.length,
    upcoming: bookings.filter((b) => b.status === "upcoming").length,
    completed: bookings.filter((b) => b.status === "completed").length,
    cancelled: bookings.filter((b) => b.status === "cancelled").length,
  };

  // const visible = filter === "all" ? bookings : bookings.filter((b) => b.status === filter);
  const filtered = filter === 'all' ? bookings : bookings.filter((b)=> b.status === filter);
  const visible = [...filtered].sort((a, b) => sort === "newest"
    ? b.startTime.localeCompare(a.startTime)
    : a.startTime.localeCompare(b.startTime),
  );

  function onSortChange(e:React.ChangeEvent<HTMLSelectElement>){
    const next = new URLSearchParams(params);
    if(e.target.value === 'newest') next.delete('sort');
    else next.set('sort',e.target.value);
    setParams(next);
  }

  function selectFilter(f:BookingFilter){
    const next = new URLSearchParams(params);
    if(f === 'all') next.delete("status");
    else next.set("status",f);
    setParams(next);
  }

  function openCancel(b: BookingListItem) {
  setNotice("");
  setCancelling(b);
  }

  function handleCancelled(id: number) {
  setBookings((prev) =>
    prev.map((b) =>
      b.id === id ? { ...b, status: "cancelled" as const } : b,
    ),
  );
  setCancelling(null);
  setNotice("Your booking has been cancelled.");
  }

  function openReschedule(b:BookingListItem){
    setNotice("");
    setRescheduling(b);
  }

  function handleRescheduled(updated:Booking){
    setBookings((prev) =>
    prev.map((b) =>
      b.id === updated.id
        ? { ...b, startTime: updated.startTime, endTime: updated.endTime }
        : b,
    ),
  );
  setRescheduling(null);
  setNotice("Your booking has been rescheduled.");
  }

  function openReview(b: BookingListItem) {
    setNotice("");
    setReviewing(b);
  }

  function handleReviewed(id: number) {
    setBookings((prev) =>
      prev.map((b) => (b.id === id ? { ...b, reviewed: true } : b)),
    );
    setReviewing(null);
    setNotice("Thanks! Your review has been posted.");
  }

  return (
    <div>
      <h1 className="text-4xl font-bold text-navy">My Bookings</h1>
      <p className="mt-2 text-slate-600">
        Track and manage all your bookings in one place.
      </p>
      {notice && (
      <p
        role="status"
        className="mt-6 rounded-lg bg-green-50 p-3 text-sm font-medium text-green-700"
      >
        {notice}
      </p>
    )}

      {loading && <p className="mt-6 text-slate-500">Loading bookings…</p>}
      {error && <p className="mt-6 text-red-600">{error}</p>}

      {!loading && !error && bookings.length === 0 && (
        <div className="mt-6 rounded-2xl bg-white p-8 text-center shadow-sm">
          <p className="font-medium text-navy">No bookings yet</p>
          <p className="mt-1 text-sm text-slate-500">
            When you book a service, it will show up here.
          </p>
          <Link
            to="/services"
            className="mt-4 inline-block text-sm font-medium text-brand hover:underline"
          >
            Browse services
          </Link>
        </div>
      )}

      {!loading && !error && bookings.length > 0 && (
        <div className="mt-6 grid gap-6 lg:grid-cols-[240px_1fr]">
          <BookingsSidebar
            counts={counts}
            active={filter}
            onSelect={selectFilter}
          />

          <section>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-slate-500">
                Showing {visible.length} of {bookings.length} bookings
              </p>
              <label className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-600">
                 Sort by:
              <select
                value={sort}
                onChange={onSortChange}
                className="bg-transparent font-medium text-navy outline-none"
              >
                {SORT_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
              </label>
            </div>

            {visible.length === 0 ? (
              <div className="rounded-2xl bg-white p-8 text-center shadow-sm">
                <p className="font-medium text-navy">
                  No {filter} bookings
                </p>
                <button
                  type="button"
                  onClick={() => selectFilter("all")}
                  className="mt-3 text-sm font-medium text-brand hover:underline"
                >
                  Show all bookings
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {visible.map((b) => (
                  <MyBookingCard key={b.id} booking={b} onCancel={openCancel} onReview={openReview} onReschedule={openReschedule}/>
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      {cancelling && (
  <CancelBookingModal
    booking={cancelling}
    onClose={() => setCancelling(null)}
    onCancelled={handleCancelled}
  />
)}

{rescheduling && (
  <RescheduleBookingModal
    booking={rescheduling}
    onClose={() => setRescheduling(null)}
    onRescheduled={handleRescheduled}
  />
)}

{reviewing && (
  <ReviewModal
    booking={reviewing}
    onClose={() => setReviewing(null)}
    onReviewed={handleReviewed}
  />
)}

    </div>
  );
}
   