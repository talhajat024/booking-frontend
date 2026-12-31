import { Link } from "react-router-dom";
import {
  ArrowRight,
  BadgeCheck,
  CalendarDays,
  Clock,
  MapPin,
  RefreshCw,
  Trash2,
  Check,
  Star,
  CalendarClock
} from "lucide-react";

import { PRICE_UNIT_LABELS, CURRENCY_SYMBOL } from "../price-units";
import { cardImage } from "../image-url";
import { formatDate,formatTime } from "../format";
import type { BookingListItem,BookingStatus } from "../types";

const STATUS_LABEL: Record<BookingStatus, string> = {
  upcoming: "Upcoming",
  completed: "Completed",
  cancelled: "Cancelled",
};

const STATUS_BADGE: Record<BookingStatus, string> = {
  upcoming: "bg-white text-brand border-blue-200",
  completed: "bg-white text-green-600 border-green-200",
  cancelled: "bg-white text-red-600 border-red-200",
};

type Props = { 
  booking: BookingListItem, 
  onCancel: (booking: BookingListItem) => void;
   onReview:(booking:BookingListItem)=> void;
   onReschedule: (booking: BookingListItem) => void;
  };

export default function MyBookingCard({booking:b,onCancel,onReview,onReschedule}:Props){
    return(
        <article className="flex flex-col gap-4 rounded-2xl bg-white p-4 shadow-sm md:flex-row md:items-center">
            <div className="relative aspect-3/2 w-full shrink-0 overflow-hidden rounded-xl bg-linear-to-br from-blue-50 to-blue-100 md:w-52">
            {b.imageUrl ? (
                <img
                  src={cardImage(b.imageUrl)}
                  alt={b.serviceName}
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center">
                  <CalendarDays size={40} className="text-brand/40" />
                </div>
              )}
              <span
                className={`absolute left-2 top-2 rounded-full border px-2.5 py-0.5 text-xs font-medium ${STATUS_BADGE[b.status]}`}
              >
                {STATUS_LABEL[b.status]}
              </span>
            </div>

                 <div className="min-w-0 flex-1">
             <h2 className="text-lg font-semibold text-navy">{b.serviceName}</h2>
             <p className="mt-1 flex items-center gap-1 text-sm text-brand">
               {b.businessName}
               {b.businessVerified && (
                 <BadgeCheck
                   size={14}
                   className="shrink-0"
                   aria-label="Verified business"
                 />
               )}
             </p>
            </div>

             <div className="space-y-1.5 text-sm text-slate-600 md:w-56">
               <p className="flex items-center gap-2">
                 <CalendarDays size={16} className="shrink-0 text-slate-500" />
                 {formatDate(b.startTime)}
               </p>
               <p className="flex items-center gap-2">
                 <Clock size={16} className="shrink-0 text-slate-500" />
                 {formatTime(b.startTime)} – {formatTime(b.endTime)}
               </p>
               {b.businessCity && (
                 <p className="flex items-center gap-2">
                   <MapPin size={16} className="shrink-0 text-slate-500" />
                   {b.businessCity}
                 </p>
               )}
               <p className="pt-1 text-slate-500">
                 <span className="text-xl font-bold text-navy">
                   {CURRENCY_SYMBOL}
                   {Number.isInteger(b.price) ? b.price : b.price.toFixed(2)}
                 </span>{" "}
                 {PRICE_UNIT_LABELS[b.priceUnit]}
               </p>
             </div>

            <div className="flex flex-col gap-2 md:w-44">
             <Link
               to={`/services/${b.serviceId}`}
               className="flex items-center justify-center gap-2 rounded-lg border border-brand bg-white px-4 py-2 text-sm font-medium text-brand hover:bg-blue-50"
             >
               View Details <ArrowRight size={16} />
             </Link>

            {b.status === "upcoming" && (
            <>
              {b.canReschedule && (
              <button
                type="button"
                onClick={() => onReschedule(b)}
                className="flex items-center justify-center gap-2 rounded-lg border border-brand bg-white px-4 py-2 text-sm font-medium text-brand hover:bg-blue-50"
              >
                <CalendarClock size={16} /> Reschedule
              </button>
            )}
              <button
                type="button"
                onClick={() => onCancel(b)}
                className="flex items-center justify-center gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-100"
              >
                <Trash2 size={16} /> Cancel Booking
              </button>
            </>
          )}

             {b.status === "completed" && (
            <>
              {b.reviewed ? (
                <p className="flex items-center justify-center gap-2 rounded-lg bg-green-50 px-4 py-2 text-sm font-medium text-green-700">
                  <Check size={16} /> Reviewed
                </p>
              ) : (
                <button
                  type="button"
                  onClick={() => onReview(b)}
                  className="flex items-center justify-center gap-2 rounded-lg border border-brand bg-white px-4 py-2 text-sm font-medium text-brand hover:bg-blue-50"
                >
                  <Star size={16} /> Leave a Review
                </button>
              )}
              <Link
                to={`/services/${b.serviceId}`}
                className="flex items-center justify-center gap-2 rounded-lg bg-blue-50 px-4 py-2 text-sm font-medium text-brand hover:bg-blue-100"
              >
                <RefreshCw size={16} /> Book Again
              </Link>
            </>
          )}
          </div>
        </article>
    )
}

