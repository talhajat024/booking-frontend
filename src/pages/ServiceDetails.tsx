import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  Building2,
  Clock,
  Heart,
  Leaf,
  CalendarDays,
  MapPin,
  Share2,
  ShieldCheck,
  Star,
} from "lucide-react";
import { api, ApiError } from "../api";
import { CATEGORY_ICONS } from "../category-icons";
import { CATEGORY_LABELS } from "../categories";
import { PRICE_UNIT_LABELS, CURRENCY_SYMBOL } from "../price-units";
import { cardImage } from "../image-url";
import type { ServiceDetail } from "../types";
import ServiceTabs from "../components/ServiceTabs";
import ReviewsStrip from "../components/ReviewsStrip";
import BookingCard from "../components/BookingCard";

export default function ServiceDetails() {
  const { id } = useParams();

  const [service, setService] = useState<ServiceDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setNotFound(false);
    setError("");

    api<ServiceDetail>(`/services/${id}`, { signal: controller.signal })
      .then(setService)
      .catch((err) => {
        if ((err as Error).name === "AbortError") return;
        if (
          err instanceof ApiError &&
          (err.status === 404 || err.status === 400)
        ) {
          setNotFound(true);
        } else {
          setError((err as Error).message);
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [id]);

  return (
    <div>
      <Link
        to="/services"
        className="inline-flex items-center gap-2 text-sm font-medium text-navy hover:underline"
      >
        <ArrowLeft size={16} /> Back to Services
      </Link>

      {loading && <p className="mt-6 text-slate-500">Loading service...</p>}
      {notFound && (
        <p className="mt-6 font-medium text-navy">Service not found.</p>
      )}

      {error && <p className="mt-6 text-red-600">{error}</p>}
      {/* {service && !loading && (
                 <h1 className="mt-6 text-3xl font-bold text-navy">{service.name}</h1>
             )} */}
      {service && !loading && (
        <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
          <div className="min-w-0 space-y-6">
          <div className="grid gap-6 md:grid-cols-2">
            {/* image column */}
            <div>
              <div className="flex aspect-3/2 items-center justify-center overflow-hidden rounded-2xl bg-linear-to-br from-blue-50 to-blue-100">
                {service.imageUrl ? (
                  <img
                    src={cardImage(service.imageUrl)}
                    alt={service.name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  (() => {
                    const Icon = CATEGORY_ICONS[service.businessCategory];
                    return <Icon size={56} className="text-brand/40" />;
                  })()
                )}
              </div>

              {/* DEMO: thumbnails, services have one image only for now */}
              {service.imageUrl && (
                <div className="mt-3 grid grid-cols-4 gap-2">
                  {[0, 1, 2, 3].map((i) => (
                    <div
                      key={i}
                      className={
                        i === 0
                          ? "aspect-3/2 overflow-hidden rounded-lg ring-2 ring-brand"
                          : "aspect-3/2 overflow-hidden rounded-lg opacity-70"
                      }
                    >
                      <img
                        src={cardImage(service.imageUrl as string)}
                        alt=""
                        className="h-full w-full object-cover"
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* info column */}
            <div>
              <div className="flex items-start justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-sm font-medium text-brand">
                  {(() => {
                    const Icon = CATEGORY_ICONS[service.businessCategory];
                    return <Icon size={16} />;
                  })()}
                  {CATEGORY_LABELS[service.businessCategory]}
                </span>

                {/* DEMO: not functional yet */}
                <div className="flex gap-2">
                  <button
                    type="button"
                    title="Coming soon"
                    className="rounded-full border border-slate-200 bg-white p-2 text-slate-600 hover:bg-slate-50"
                    aria-label="Add to favorites"
                  >
                    <Heart size={16} />
                  </button>
                  <button
                    type="button"
                    title="Coming soon"
                    className="rounded-full border border-slate-200 bg-white p-2 text-slate-600 hover:bg-slate-50"
                    aria-label="Share"
                  >
                    <Share2 size={16} />
                  </button>
                </div>
              </div>

              <h1 className="mt-3 text-3xl font-bold text-navy">
                {service.name}
              </h1>

              {/* DEMO: services have no description field yet */}
              <p className="mt-2 text-slate-600">
                Professional and reliable service from a trusted local provider.
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-slate-600">
                {service.avgRating !== null ? (
                  <span className="inline-flex items-center gap-1">
                    <Star size={16} className="fill-amber-400 text-amber-400" />
                    <span className="font-semibold text-navy">
                      {service.avgRating.toFixed(1)}
                    </span>
                    ({service.reviewCount}{" "}
                    {service.reviewCount === 1 ? "review" : "reviews"})
                  </span>
                ) : (
                  <span>No reviews yet</span>
                )}
                <span className="inline-flex items-center gap-1">
                  <Clock size={16} /> {service.durationMinutes} min
                </span>
                {service.businessVerified && (
                  <span className="inline-flex items-center gap-1">
                    <ShieldCheck size={16} className="text-brand" /> Verified
                    Provider
                  </span>
                )}
                {service.isFeatured && (
                  <span className="inline-flex items-center gap-1 rounded-full border border-blue-200 bg-white px-2.5 py-0.5 text-xs font-medium text-brand">
                    <Star size={12} className="fill-brand text-brand" />{" "}
                    Featured
                  </span>
                )}
              </div>

              <p className="mt-5 text-slate-500">
                <span className="text-4xl font-bold text-navy">
                  {CURRENCY_SYMBOL}
                  {Number.isInteger(service.price)
                    ? service.price
                    : service.price.toFixed(2)}
                </span>{" "}
                {PRICE_UNIT_LABELS[service.priceUnit]}
              </p>

              {/* DEMO: feature chips, no data behind them yet */}
              <div className="mt-5 flex flex-wrap gap-2">
                <span className="inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1.5 text-sm text-navy">
                  <ShieldCheck size={16} className="text-brand" /> Trained
                  Professionals
                </span>
                <span className="inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1.5 text-sm text-navy">
                  <Leaf size={16} className="text-teal" /> Eco-Friendly Products
                </span>
                <span className="inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1.5 text-sm text-navy">
                  <CalendarDays size={16} className="text-brand" /> Flexible
                  Schedule
                </span>
                <span className="inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1.5 text-sm text-navy">
                  <Heart size={16} className="text-brand" /> 100% Satisfaction
                </span>
              </div>
            </div>
          </div>
          <ServiceTabs reviewCount={service.reviewCount} />                           
          {service.reviewCount > 0 && <ReviewsStrip />}
          </div>
          <div className="space-y-6">
            {/* <aside className="h-fit rounded-2xl bg-white p-5 shadow-sm">
              <h2 className="text-xl font-bold text-navy">Book This Service</h2>
              <p className="mt-2 text-sm text-slate-500">Booking comes next.</p>
            </aside> */}
            <BookingCard serviceId={service.id} />

            <section className="rounded-2xl bg-white p-5 shadow-sm">
              <h2 className="text-lg font-semibold text-navy">
                Service Provider
              </h2>

              <div className="mt-4 flex items-center gap-4">
                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-blue-100 text-brand">
                  <Building2 size={28} />
                </div>

                <div className="min-w-0">
                  <p className="flex items-center gap-1.5 font-semibold text-navy">
                    {service.businessName}
                    {service.businessVerified && (
                      <BadgeCheck
                        size={16}
                        className="shrink-0 text-brand"
                        aria-label="Verified business"
                      />
                    )}
                  </p>

                  {service.businessCity && (
                    <p className="mt-0.5 flex items-center gap-1 text-sm text-slate-500">
                      <MapPin size={14} /> {service.businessCity}
                    </p>
                  )}

                  {service.businessDescription && (
                    <p className="mt-1 text-sm text-slate-600">
                      {service.businessDescription}
                    </p>
                  )}
                </div>
              </div>

              {/* DEMO: no provider profile page yet */}
              <button
                type="button"
                title="Coming soon"
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg border border-brand bg-white px-4 py-2.5 text-sm font-semibold text-brand hover:bg-blue-50"
              >
                View Profile <ArrowRight size={16} />
              </button>
            </section>
          </div>
        </div>
      )}
    </div>
  );
}
