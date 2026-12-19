import { useEffect,useState } from "react";
import { Star } from "lucide-react";
import { api } from "../api";
import { formatDate } from "../format";
import type { ReviewListItem } from "../types";

type Props = {serviceId:number};

function initials(name:string):string{
    return name
    .split(" ")
    .map((w)=> w[0])
    .slice(0,2)
    .join("")
    .toUpperCase();
}

export default function ReviewsList({serviceId}:Props){

    const [reviews,setReviews]= useState<ReviewListItem[]>([]);
    const [loading,setLoading]= useState(true);
    const [error,setError] = useState("");

    useEffect(()=> {
        const controller = new AbortController();
        setLoading(true);
        setError("");

        api<ReviewListItem[]>(`/services/${serviceId}/reviews`, {
      signal: controller.signal,
    }).then(setReviews)
    .catch((err)=>{
        if((err as Error).name === "AbortError") return;
        setError((err as Error).message);
    })
    .finally(()=>{
        if(!controller.signal.aborted) setLoading(false);
    });
    return ()=> controller.abort();
    },[serviceId]);

     if (loading) return <p className="text-sm text-slate-500">Loading reviews…</p>;
    if (error) return <p className="text-sm text-red-600">{error}</p>;
    if (reviews.length === 0) {
      return <p className="text-sm text-slate-500">No reviews yet.</p>;
    }

    return (
        <ul className="space-y-5">
            {reviews.map((r)=> (
              <li key={r.id} className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-100 text-sm font-semibold text-brand">
            {initials(r.customerName)}
          </span>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-navy">{r.customerName}</p>
            <p className="text-xs text-slate-500">{formatDate(r.createdAt)}</p>
            <div className="mt-1 flex gap-0.5" aria-label={`${r.rating} out of 5`}>
              {[1, 2, 3, 4, 5].map((n) => (
                <Star
                  key={n}
                  size={14}
                  className={
                    n <= r.rating
                      ? "fill-amber-400 text-amber-400"
                      : "text-slate-300"
                  }
                />
              ))}
            </div>
            {r.comment && (
              <p className="mt-1 text-sm text-slate-600">{r.comment}</p>
            )}
          </div>
        </li>
            ))}
        </ul>
    )
}

