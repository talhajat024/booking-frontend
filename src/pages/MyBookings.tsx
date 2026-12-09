import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api";
import MyBookingCard from "../components/MyBookingCard";
import type { BookingListItem } from "../types";

export default function MyBookings() {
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

  return (
    <div>
      <h1 className="text-4xl font-bold text-navy">My Bookings</h1>
      <p className="mt-2 text-slate-600">
        Track and manage all your bookings in one place.
      </p>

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

      <div className="mt-6 space-y-4">
        {bookings.map((b) => (
          <MyBookingCard key={b.id} booking={b} />
        ))}
      </div>
    </div>
  );
}