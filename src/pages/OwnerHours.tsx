import { useEffect,useState } from "react";
import { Info,Clock } from "lucide-react";
import { api } from "../api";
import { to12h } from "../format";
import type { Availability, OwnerBusiness } from "../types";

const DAYS = [
  { value: 1, label: "Monday" },
  { value: 2, label: "Tuesday" },
  { value: 3, label: "Wednesday" },
  { value: 4, label: "Thursday" },
  { value: 5, label: "Friday" },
  { value: 6, label: "Saturday" },
  { value: 0, label: "Sunday" },
];

export default function OwnerHours(){

    const [businesses,setBusinesses]= useState<OwnerBusiness[]>([]);
    const [businessId,setBusinessId]= useState<number | null>(null);
    const [hours,setHours]=useState<Availability[]>([]);
    const [loading,setLoading]=useState(true);
    const [error,setError]=useState("");

    useEffect(()=>{
        const controller = new AbortController();
        api<OwnerBusiness[]>("/businesses/mine",{signal:controller.signal})
        .then((list)=>{
            setBusinesses(list);
            if(list.length > 0) setBusinessId(list[0].id);
            else setLoading(false);
        })
        .catch((err)=>{
            if((err as Error).name === "AbortError") return;
            setError((err as Error).message);
            setLoading(false);
        });
        return ()=> controller.abort();
    },[])

    useEffect(()=>{
        if(businessId === null) return;
        const controller = new AbortController();
        setLoading(true);
        setError("");

        api<Availability[]>(`/businesses/${businessId}/availability`,{signal:controller.signal})
        .then(setHours)
        .catch((err)=>{
            if((err as Error).name === "AbortError") return;
            setError((err as Error).message);
        })
        .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
        });
        return ()=> controller.abort();

    },[businessId])

    return (
        <div>
            <div className="flex flex-wrap items-start justify-between gap-4">

                <div className="flex items-center gap-4">
                  <span className="flex h-20 w-20 items-center justify-center rounded-full bg-blue-100 text-brand">
                    <Clock size={40} />
                  </span>
                  <div>
                    <h1 className="text-4xl font-bold text-navy">Working Hours</h1>
                    <p className="mt-2 text-slate-600">
                      Set your business hours so customers can book at the right time.
                    </p>
                  </div>
                </div>

                {businesses.length > 0 && (
                    <select 
                    area-label="Business" 
                    value={businessId ?? ""}
                    onChange={(e)=>setBusinessId(Number(e.target.value))}
                    className="rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-navy">
                        {businesses.map((b)=>(
                            <option key={b.id} value={b.id}>{b.name}</option>
                        ))}
                    </select>
                )}
            </div>

            {/* Loading , error, no data */}
            {loading && <p className="mt-6 text-slate-500">Loading hours…</p>}
            {error && <p className="mt-6 text-slate-500">Error: {error}</p>}
            {!loading && !error && businesses.length === 0 && (
                <p className="mt-6 text-slate-500">You don't have a business yet.</p>
            )}

            {!loading && !error && businessId !== null && (
                <div className="mt-6 max-w-3xl rounded-2xl bg-white p-4 shadow-sm">
                    {hours.length === 0 && (
                    <p className="mb-3 rounded-xl bg-amber-50 p-4 text-sm text-amber-700">
                      No working hours set, so customers can't book yet.
                    </p>
                     )}

                    <ul className="divide-y divide-slate-100">
                     {DAYS.map(({value,label})=> {
                        const day = hours.find((h)=>h.dayOfWeek === value);
                        return(
                            <li key={value} className="flex flex-wrap items-center gap-4 px-3 py-4">
                                <span className="w-32 font-semibold text-navy">{label}</span>
                                <span
                                   className={
                                     day
                                       ? "inline-flex w-24 items-center gap-2 rounded-full bg-emerald-50 px-3 py-1.5 text-sm font-medium text-emerald-700"
                                       : "inline-flex w-24 items-center gap-2 rounded-full bg-red-50 px-3 py-1.5 text-sm font-medium text-red-600"
                                   }
                                 >
                                   <span className="h-2 w-2 rounded-full bg-current" />
                                   {day ? "Open" : "Closed"}
                                 </span>
                                 <span className="text-sm font-medium text-navy">
                                   {/* the API returns "HH:MM:SS"; to12h reads the first two parts */}
                                   {day ? `${to12h(day.startTime)} – ${to12h(day.endTime)}` : "—"}
                                 </span>
                            </li>
                        );
                     })}
                    </ul>

                     <p className="mt-3 flex items-center gap-3 rounded-xl bg-blue-50 p-4 text-sm text-navy">
                       <Info size={18} className="shrink-0 text-brand" />
                       All services under this business will follow these working hours.
                     </p>
                </div>
            )}
        </div>
    )
}