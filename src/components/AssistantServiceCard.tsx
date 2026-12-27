import { Link } from "react-router-dom";
import { ArrowRight, MapPin, Star } from "lucide-react";
import { CATEGORY_ICONS } from "../category-icons";
import { cardImage } from "../image-url";
import { CURRENCY_SYMBOL, PRICE_UNIT_LABELS } from "../price-units";
import type { ServiceListItem } from "../types";

export default function AssistantServiceCard({ service: s }: { service: ServiceListItem }) {
  const Icon = CATEGORY_ICONS[s.businessCategory];

  return (
    <div className="flex flex-wrap items-center gap-4 rounded-xl border border-blue-100 bg-white p-3">
      <div className="flex h-20 w-24 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-blue-50">
        {s.imageUrl ? (
          <img src={cardImage(s.imageUrl)} alt="" className="h-full w-full object-cover" />
        ) : (
          <Icon size={32} className="text-brand/40" />
        )}
      </div>

      <div className="min-w-0 flex-1">
        <p className="font-semibold text-navy">{s.name}</p>
        <p className="text-sm text-slate-600">
          {s.businessName} · {CURRENCY_SYMBOL}{s.price} {PRICE_UNIT_LABELS[s.priceUnit]}
        </p>
        <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
          <Star size={13} className="fill-amber-400 text-amber-400" />
          {s.avgRating === null ? "No reviews yet" : `${s.avgRating.toFixed(1)} (${s.reviewCount})`}
        </p>
        {s.businessCity && (
          <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
            <MapPin size={13} /> {s.businessCity}
          </p>
        )}
      </div>

      <Link
        to={`/services/${s.id}`}
        className="inline-flex items-center gap-1 rounded-lg border border-brand px-3 py-2 text-sm font-medium text-brand hover:bg-blue-50"
      >
        View Details <ArrowRight size={14} />
      </Link>
    </div>
  );
}