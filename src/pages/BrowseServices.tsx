import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  BadgeCheck,
  Filter,
  LayoutGrid,
  MapPin,
  Search,
  Star,
  ArrowRight,
} from "lucide-react";
import { PRICE_UNIT_LABELS, CURRENCY_SYMBOL } from "../price-units";
import { CATEGORY_ICONS } from "../category-icons";
import { api } from "../api";
import { CATEGORY_LABELS, BUSINESS_CATEGORIES } from "../categories";
import type { BusinessCategory } from "../categories";
import type { ServiceListItem, ServicePage } from "../types";
import HeroIllustration from "../components/HeroIllustration";
import { Link } from "react-router-dom";
import { PRICE_RANGES, RATING_OPTIONS, SORT_OPTIONS } from "../filters";
import { cardImage } from "../image-url";

const SELECT_CLASS =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-navy outline-none focus:border-brand";

const PAGE_SIZE = 12;

function toPrice(value: string): number | null {
  const n = Number(value);
  return value !== "" && n >= 0 ? n : null;
}

export default function BrowseServices() {
  const [params, setParams] = useSearchParams();
  const q = params.get("q") ?? "";

  // only accept values that are real categories
  const category =
    BUSINESS_CATEGORIES.find((c) => c === params.get("category")) ?? null;
  const minPriceParam = params.get("minPrice") ?? "";
  const maxPriceParam = params.get("maxPrice") ?? "";


    const preset = PRICE_RANGES.find(
    (r) =>
      String(r.min ?? "") === minPriceParam &&
      String(r.max ?? "") === maxPriceParam,
  );
  const minPrice = toPrice(minPriceParam);
  const maxPrice = toPrice(maxPriceParam);
  const isCustomPrice = !preset && (minPrice !== null || maxPrice !== null);
  const priceId = isCustomPrice ? "custom" : (preset?.id ?? "any");
  const customLabel =
    minPrice === null
      ? `Up to ${CURRENCY_SYMBOL}${maxPrice}`
      : maxPrice === null
        ? `From ${CURRENCY_SYMBOL}${minPrice}`
        : `${CURRENCY_SYMBOL}${minPrice} – ${CURRENCY_SYMBOL}${maxPrice}`;


  const minRating =
    RATING_OPTIONS.find((o) => o.value === params.get("minRating"))?.value ??
    "";
  const sort =
    SORT_OPTIONS.find((o) => o.value === params.get("sort"))?.value ??
    "popular";
  const page = Math.max(1, Number.parseInt(params.get("page") ?? "1", 10) || 1);
  const city = params.get("city") ?? "";

  const [services, setServices] = useState<ServiceListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [total, setTotal] = useState(0);
  const [cities, setCities] = useState<string[]>([]);

  function selectCategory(c: BusinessCategory | null) {
    const next = new URLSearchParams(params);
    next.delete("page");
    if (c) next.set("category", c);
    else next.delete("category");
    setParams(next);
  }

  const hasFilters =
    q !== "" ||
    category !== null ||
    city !== "" ||
    priceId !== "any" ||
    minRating !== "";

  function clearFilters() {
    const next = new URLSearchParams();
    const keepSort = params.get("sort");
    if (keepSort) next.set("sort", keepSort); // sort is a preference, not a filter
    setParams(next);
  }

  function onApplyFilters(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const next = new URLSearchParams(params);
    next.delete("page");

    const cat = String(data.get("category") ?? "");
    if (cat) next.set("category", cat);
    else next.delete("category");

    const range =
      PRICE_RANGES.find((r) => r.id === data.get("price")) ?? PRICE_RANGES[0];
    if (range.min !== null) next.set("minPrice", String(range.min));
    else next.delete("minPrice");

    if (range.max !== null) next.set("maxPrice", String(range.max));
    else next.delete("maxPrice");

    const rating = String(data.get("rating") ?? "");
    if (rating) next.set("minRating", rating);
    else next.delete("minRating");

    setParams(next);
  }

  function onSortChange(e: React.ChangeEvent<HTMLSelectElement>) {
    const next = new URLSearchParams(params);
    next.delete("page");
    if (e.target.value === "popular") next.delete("sort");
    else next.set("sort", e.target.value);
    setParams(next);
  }

  function onHeroSearch(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const value = String(new FormData(e.currentTarget).get("q") ?? "").trim();
    const next = new URLSearchParams(params);
    next.delete("page");
    if (value) next.set("q", value);
    else next.delete("q");
    const cityValue = String(new FormData(e.currentTarget).get("city") ?? "");
    if (cityValue) next.set("city", cityValue);
    else next.delete("city");
    setParams(next);
  }

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const firstShown = total === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
  const lastShown = (page - 1) * PAGE_SIZE + services.length;

  function goToPage(p: number) {
    const next = new URLSearchParams(params);
    if (p <= 1) next.delete("page");
    else next.set("page", String(p));
    setParams(next);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  useEffect(() => {
    api<string[]>("/services/cities")
      .then(setCities)
      .catch(() => setCities([]));
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError("");

    const qs = new URLSearchParams();
    if (q) qs.set("q", q);
    if (category) qs.set("category", category);
    if (city) qs.set("city", city);
       if (minPrice !== null) qs.set("minPrice", String(minPrice));
    if (maxPrice !== null) qs.set("maxPrice", String(maxPrice));
    if (minRating) qs.set("minRating", minRating);
    qs.set("sort", sort);
    qs.set("page", String(page));
    qs.set("limit", String(PAGE_SIZE));

    api<ServicePage>(`/services?${qs.toString()}`, {
      signal: controller.signal,
    })
      .then((data) => {
        setServices(data.items);
        setTotal(data.total);
      })
      .catch((err) => {
        if ((err as Error).name === "AbortError") return;
        setError((err as Error).message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [q, category, city, minPrice, maxPrice, minRating, sort, page]);

  return (
    <div>
      <section className="relative overflow-hidden py-8 md:py-10">
        <div className="pointer-events-none absolute -right-16 -top-20 h-80 w-80 rounded-full bg-blue-100/70" />
        <div className="pointer-events-none absolute right-56 top-24 hidden h-14 w-14 rounded-full bg-blue-200/50 lg:block" />
        <div className="pointer-events-none absolute right-0 top-1/2 hidden h-40 w-48 -translate-y-1/2 lg:block">
          <HeroIllustration />
        </div>

        <div className="relative">
          <h1 className="text-4xl font-bold text-navy">
            Find the right service for you
          </h1>
          <p className="mt-3 max-w-xl text-slate-600">
            Discover trusted professionals and businesses, book services easily,
            and get things done.
          </p>

          <form
            key={`${q}|${city}|${cities.length}`}
            onSubmit={onHeroSearch}
            className="mt-6 flex max-w-3xl flex-wrap items-center gap-3 rounded-2xl border border-slate-200 bg-white p-1.5"
          >
            <div className="flex min-w-48 flex-1 items-center gap-2 px-3">
              <Search size={18} className="text-slate-500" />
              <input
                name="q"
                defaultValue={q}
                placeholder="Search for services (e.g. Website Design)"
                className="w-full bg-transparent text-sm outline-none placeholder:text-slate-400"
              />
            </div>
            <div className="flex items-center gap-2 border-l border-slate-200 px-3">
              <MapPin size={18} className="text-slate-500" />
              <select
                name="city"
                defaultValue={city}
                className="bg-transparent text-sm text-slate-600 outline-none"
              >
                <option value="">Your Location</option>
                {cities.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-xl bg-navy px-5 py-2 text-sm font-semibold text-white hover:bg-navy/90"
            >
              Search <ArrowRight size={16} />
            </button>
          </form>
        </div>
      </section>

      <div className="mt-6 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => selectCategory(null)}
          className={
            category === null
              ? "flex items-center gap-2 rounded-full bg-navy px-5 py-2.5 text-sm font-medium text-white"
              : "flex items-center gap-2 rounded-full border border-slate-200 bg-white px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
          }
        >
          <LayoutGrid size={18} /> All Services
        </button>
        {BUSINESS_CATEGORIES.map((c) => {
          const Icon = CATEGORY_ICONS[c];
          return (
            <button
              key={c}
              type="button"
              onClick={() => selectCategory(c)}
              className={
                category === c
                  ? "flex items-center gap-2 rounded-full bg-navy px-5 py-2.5 text-sm font-medium text-white"
                  : "flex items-center gap-2 rounded-full border border-slate-200 bg-white px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
              }
            >
              <Icon size={18} /> {CATEGORY_LABELS[c]}
            </button>
          );
        })}
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[260px_1fr]">
        <aside className="h-fit rounded-2xl bg-white p-5 shadow-sm">
          <form key={params.toString()} onSubmit={onApplyFilters}>
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-lg font-semibold text-navy">
                <Filter size={18} /> Filters
              </h2>
              <button
                type="button"
                onClick={clearFilters}
                className="text-sm font-medium text-brand hover:underline"
              >
                Clear All
              </button>
            </div>

            <div className="mt-4 space-y-4">
              <div>
                <label
                  htmlFor="f-category"
                  className="mb-1 block text-sm font-medium text-navy"
                >
                  Category
                </label>
                <select
                  id="f-category"
                  name="category"
                  defaultValue={category ?? ""}
                  className={SELECT_CLASS}
                >
                  <option value="">All Categories</option>
                  {BUSINESS_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {CATEGORY_LABELS[c]}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="f-price"
                  className="mb-1 block text-sm font-medium text-navy"
                >
                  Price Range
                </label>
                <select
                  id="f-price"
                  name="price"
                 defaultValue={priceId}
                  className={SELECT_CLASS}
                >
                  {isCustomPrice && <option value="custom">{customLabel}</option>}
                  {PRICE_RANGES.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="f-rating"
                  className="mb-1 block text-sm font-medium text-navy"
                >
                  Rating
                </label>
                <select
                  id="f-rating"
                  name="rating"
                  defaultValue={minRating}
                  className={SELECT_CLASS}
                >
                  {RATING_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <p className="mb-1 text-sm font-medium text-navy">
                  Availability
                </p>
                <select disabled className={`${SELECT_CLASS} text-slate-500`}>
                  <option>Any Time</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              className="mt-5 w-full rounded-lg bg-navy px-4 py-3 text-sm font-semibold text-white hover:bg-navy/90"
            >
              Apply Filters
            </button>
          </form>
        </aside>

        <section>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-2xl font-bold text-navy">Popular services</h2>
              <p className="text-sm text-slate-500">
                {loading
                  ? "Loading…"
                  : total === 0
                    ? "No services"
                    : `Showing ${firstShown}–${lastShown} of ${total} services`}
              </p>
            </div>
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

          {loading && <p className="mt-6 text-slate-500">Loading services…</p>}

          {error && <p className="mt-6 text-red-600">{error}</p>}

          {!loading && !error && services.length === 0 && (
            <div className="mt-6 rounded-2xl bg-white p-8 text-center shadow-sm">
              <p className="font-medium text-navy">No services found</p>
              <p className="mt-1 text-sm text-slate-500">
                {hasFilters
                  ? "Try a different search or category."
                  : "No services have been added yet."}
              </p>
              {hasFilters && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="mt-4 text-sm font-medium text-brand hover:underline"
                >
                  Clear filters
                </button>
              )}
            </div>
          )}

          <div className="mt-6 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {services.map((s) => {
              const Icon = CATEGORY_ICONS[s.businessCategory];
              return (
                <div
                  key={s.id}
                  className="overflow-hidden rounded-2xl bg-white shadow-sm"
                >
                  <div className="relative flex aspect-3/2 items-center justify-center bg-linear-to-br from-blue-50 to-blue-100">
                    {s.imageUrl ? (
                      <img
                        src={cardImage(s.imageUrl)}
                        alt={s.name}
                        loading="lazy"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <Icon size={44} className="text-brand/40" />
                    )}
                    {s.isFeatured && (
                      <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full border border-blue-200 bg-white px-2.5 py-1 text-xs font-medium text-brand">
                        <Star size={12} className="fill-brand text-brand" />{" "}
                        Featured
                      </span>
                    )}
                  </div>

                  <div className="p-4">
                    <h2 className="text-base font-semibold text-navy">
                      {s.name}
                    </h2>

                    <p className="mt-0.5 flex items-center gap-1 text-sm text-brand">
                      {s.businessName}
                      {s.businessVerified && (
                        <BadgeCheck
                          size={14}
                          className="text-brand"
                          aria-label="Verified business"
                        />
                      )}
                    </p>

                    <div className="mt-1 flex items-center gap-1 text-xs text-slate-500">
                      {s.avgRating !== null ? (
                        <>
                          <Star
                            size={13}
                            className="fill-amber-400 text-amber-400"
                          />
                          <span>{s.avgRating.toFixed(1)}</span>
                          <span>
                            ({s.reviewCount}{" "}
                            {s.reviewCount === 1 ? "review" : "reviews"})
                          </span>
                        </>
                      ) : (
                        <span>No reviews yet</span>
                      )}
                    </div>

                    <p className="mt-3 text-sm text-slate-500">
                      From{" "}
                      <span className="text-xl font-bold text-navy">
                        {CURRENCY_SYMBOL}
                        {Number.isInteger(s.price)
                          ? s.price
                          : s.price.toFixed(2)}
                      </span>{" "}
                      {PRICE_UNIT_LABELS[s.priceUnit]}
                    </p>

                    <Link
                      to={`/services/${s.id}`}
                      className="mt-3 flex items-center justify-center gap-2 rounded-lg bg-blue-50 px-4 py-2 text-sm font-medium text-navy hover:bg-blue-100"
                    >
                      View Details <ArrowRight size={16} />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>

          {totalPages > 1 && (
            <nav
              className="mt-8 flex items-center justify-center gap-3"
              aria-label="Pagination"
            >
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => goToPage(page - 1)}
                className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-navy hover:bg-slate-50 disabled:opacity-50"
              >
                Previous
              </button>
              <span className="text-sm text-slate-600">
                Page {page} of {totalPages}
              </span>
              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => goToPage(page + 1)}
                className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-navy hover:bg-slate-50 disabled:opacity-50"
              >
                Next
              </button>
            </nav>
          )}
        </section>
      </div>
    </div>
  );
}
