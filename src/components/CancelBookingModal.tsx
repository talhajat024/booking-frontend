import { useEffect,useState } from "react";
import { CalendarDays,Clock,X } from "lucide-react";
import { api } from "../api";
import { formatDate,formatTime } from "../format";
import type { Booking,BookingListItem } from "../types";

const MAX_REASON = 500;

// type Props = {
//     booking:BookingListItem;
//     onClose:()=> void;
//     onCancelled:(id:number)=> void;
// }

type Props = {
    booking: Pick<BookingListItem, "id" | "serviceName" | "businessName" | "startTime" | "endTime">;
    reasonPlaceholder?: string;
    onClose: () => void;
    onCancelled: (id: number) => void;
}

export default function CancelBookingModal({booking:b,reasonPlaceholder = "Let the provider know why you're cancelling",onClose,onCancelled}:Props){

    const [reason,setReason]= useState("");
    const [submitting,setSubmitting]= useState(false);
    const [error,setError]=useState("");

    useEffect(()=>{
        function onKeyDown(e:KeyboardEvent){
            if(e.key === "Escape" && !submitting) onClose();
        }
        document.addEventListener("keydown",onKeyDown);
        return ()=> document.removeEventListener("keydown",onKeyDown);
    },[submitting,onClose])

    async function handleConfirm() {
        setSubmitting(true);
        setError("");
        try{
            await api<Booking>(`/bookings/${b.id}/cancel`, {method: "PATCH",
        body: JSON.stringify({ reason: reason.trim() || undefined }),
        });
        onCancelled(b.id);
        }
        catch(err){
            setError((err as Error).message);
            setSubmitting(false);
        }
    }

    return (
        <div className="fixed inset-0 z-30 flex items-center justify-center bg-navy/40 p-4" onMouseDown={(e) => {
        if (e.target === e.currentTarget && !submitting) onClose();
        }}>
        <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="cancel-title"
        className="w-full max-w-md rounded-2xl bg-white p-6 shadow-lg"
        >
            <div className="flex items-start justify-between gap-3">
          <h2 id="cancel-title" className="text-xl font-bold text-navy">
            Cancel this booking?
          </h2>
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            aria-label="Close"
            className="rounded-full p-1 text-slate-500 hover:bg-slate-100 disabled:opacity-50"
          >
            <X size={18} />
          </button>
        </div>

         <div className="mt-4 rounded-xl bg-slate-50 p-4">
          <p className="font-semibold text-navy">{b.serviceName}</p>
          <p className="text-sm text-brand">{b.businessName}</p>
          <p className="mt-2 flex items-center gap-2 text-sm text-slate-600">
            <CalendarDays size={16} className="shrink-0 text-slate-500" />
            {formatDate(b.startTime)}
          </p>
          <p className="mt-1 flex items-center gap-2 text-sm text-slate-600">
            <Clock size={16} className="shrink-0 text-slate-500" />
            {formatTime(b.startTime)} – {formatTime(b.endTime)}
          </p>
        </div>

        <label
          htmlFor="cancel-reason"
          className="mt-4 mb-1 block text-sm font-medium text-navy"
        >
          Reason for cancellation (optional)
        </label>
        <textarea
          id="cancel-reason"
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          maxLength={MAX_REASON}
          rows={3}
          placeholder={reasonPlaceholder}
          className="w-full resize-none rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/20"
        />
        <p className="mt-1 text-right text-xs text-slate-500">
          {reason.length}/{MAX_REASON}
        </p>

        {error && <p className="mt-2 text-sm text-red-600">{error}</p>}

        <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-navy hover:bg-slate-50 disabled:opacity-60"
          >
            Keep Booking
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={submitting}
            className="rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60"
          >
            {submitting ? "Cancelling…" : "Confirm Cancellation"}
          </button>
        </div>
      </div>
        </div>

    )
}



