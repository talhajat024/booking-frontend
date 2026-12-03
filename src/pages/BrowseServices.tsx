import {useEffect,useState} from "react";
import { useSearchParams } from "react-router-dom";
import { Clock } from "lucide-react";
import {api} from '../api';
import { CATEGORY_LABELS,BUSINESS_CATEGORIES } from "../categories";
import type { BusinessCategory } from "../categories";
import type { ServiceListItem } from "../types";

export default function BrowseServices(){

    const [params,setParams] = useSearchParams();
    const q = params.get("q") ?? "";

    // only accept values that are real categories
    const category = BUSINESS_CATEGORIES.find((c) => c === params.get("category")) ?? null;

    const [services,setServices] = useState<ServiceListItem[]>([]);
    const [loading,setLoading]=useState(true);
    const [error,setError] = useState("");

    function selectCategory(c:BusinessCategory | null){
      const next = new URLSearchParams(params);
      if(c) next.set("category",c);
      else next.delete("category");
      setParams(next);
    }

    const hasFilters = q !== "" || category !== null;

    function clearFilters(){
      setParams(new URLSearchParams());
    }

    useEffect(()=>{
        const controller = new AbortController();
        setLoading(true);
        setError("");

        const qs = new URLSearchParams();
        if (q) qs.set("q", q);
        if (category) qs.set("category", category);
        const query = qs.toString();

        api<ServiceListItem[]>(`/services${query ? `?${query}` : ""}`, {
      signal: controller.signal,
    })
        .then((data)=>{
           setServices(data);
        })
        .catch((err)=>{
            if ((err as Error).name === "AbortError") return;
            setError((err as Error).message);
        })
        .finally(()=>{
            if (!controller.signal.aborted) setLoading(false);
        });

        return () => controller.abort();
    },[q,category]);

    return(
        <div>
             <h1 className="text-2xl font-bold text-navy">Browse services</h1>
             {q && (
            <p className="mt-1 text-sm text-slate-500">Results for “{q}”</p>
            )}
             <div className="mt-4 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => selectCategory(null)}
                className={
                  category === null
                    ? "rounded-full bg-navy px-4 py-1.5 text-sm font-medium text-white"
                    : "rounded-full bg-white px-4 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
                }
              >
                All
              </button>
              {BUSINESS_CATEGORIES.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => selectCategory(c)}
                  className={
                    category === c
                      ? "rounded-full bg-navy px-4 py-1.5 text-sm font-medium text-white"
                      : "rounded-full bg-white px-4 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
                  }
                >
                  {CATEGORY_LABELS[c]}
                </button>
              ))}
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

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {services.map((s) => (
          <div key={s.id} className="rounded-2xl bg-white p-5 shadow-sm">
            <span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-medium text-brand">
              {CATEGORY_LABELS[s.businessCategory]}
            </span>
            <h2 className="mt-3 text-lg font-semibold text-navy">{s.name}</h2>
            <p className="text-sm text-slate-500">{s.businessName}</p>
            <div className="mt-4 flex items-center justify-between text-sm">
              <span className="flex items-center gap-1 text-slate-600">
                <Clock size={16} /> {s.durationMinutes} min
              </span>
              <span className="font-semibold text-navy">{s.price.toFixed(2)}</span>
            </div>
          </div>
        ))}
      </div>
        </div>
    )
}