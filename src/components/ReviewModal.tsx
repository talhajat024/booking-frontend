import { useEffect,useState } from "react";
import { Star,X } from "lucide-react";
import { api } from "../api";
import type { BookingListItem } from "../types";

const MAX_COMMENT = 1000;

type Props = {
    booking:BookingListItem;
    onClose:()=> void;
    onReviewed:(id:number)=> void;
}

export default function ReviewModal({booking:b,onClose,onReviewed}:Props){

    const [rating,setRating]=useState(0);
    const [comment,setComment]= useState("");
    const [submitting,setSubmitting]= useState(false);
    const [error,setError]= useState("");

    useEffect(()=> {
        function onKeyDown(e:KeyboardEvent){
            if(e.key === 'Escape' && !submitting) onClose();
        }
        document.addEventListener("keydown",onKeyDown);
        return ()=> document.removeEventListener("keydown",onKeyDown);
    },[submitting,onClose])

    async function handleSubmit(){
        if(rating === 0){
            setError("Please choose a star rating.");
            return;
        }
        setSubmitting(true);
        setError("");
        try{
             await api<{ id: number }>("/reviews", {
               method: "POST",
               body: JSON.stringify({
                 bookingId: b.id,
                 rating,
                 comment: comment.trim() || undefined,
               }),
             });
             onReviewed(b.id);
        }
        catch(err){
            setError((err as Error).message);
            setSubmitting(false);
        }
    }

    return (
        <div
      className="fixed inset-0 z-30 flex items-center justify-center bg-navy/40 p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !submitting) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="review-title"
        className="w-full max-w-md rounded-2xl bg-white p-6 shadow-lg"
      >
        <div className="flex items-start justify-between gap-3">
          <h2 id="review-title" className="text-xl font-bold text-navy">
            Rate your experience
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
        </div>

        <p className="mt-4 mb-2 text-sm font-medium text-navy">Your rating</p>
        <div className="flex gap-1">
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => setRating(n)}
              disabled={submitting}
              aria-label={`${n} star${n === 1 ? "" : "s"}`}
              aria-pressed={rating === n}
              className="rounded p-1 disabled:opacity-60"
            >
              <Star
                size={28}
                className={
                  n <= rating
                    ? "fill-amber-400 text-amber-400"
                    : "text-slate-300 hover:text-amber-300"
                }
              />
            </button>
          ))}
        </div>

        <label
          htmlFor="review-comment"
          className="mt-4 mb-1 block text-sm font-medium text-navy"
        >
          Comment (optional)
        </label>
        <textarea
          id="review-comment"
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          maxLength={MAX_COMMENT}
          rows={3}
          placeholder="Tell others what it was like"
          className="w-full resize-none rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/20"
        />
        <p className="mt-1 text-right text-xs text-slate-500">
          {comment.length}/{MAX_COMMENT}
        </p>

        {error && <p className="mt-2 text-sm text-red-600">{error}</p>}

        <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-navy hover:bg-slate-50 disabled:opacity-60"
          >
            Not now
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={submitting}
            className="rounded-lg bg-navy px-4 py-2.5 text-sm font-semibold text-white hover:bg-navy/90 disabled:opacity-60"
          >
            {submitting ? "Posting…" : "Post Review"}
          </button>
        </div>
      </div>
    </div>
    )
}

