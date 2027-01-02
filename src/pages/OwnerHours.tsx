import { useEffect,useState } from "react";
import { Info,Clock,Pencil } from "lucide-react";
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

const TIMES = Array.from({ length: 48 }, (_, i) => {
  const h = String(Math.floor(i / 2)).padStart(2, "0");
  const m = i % 2 === 0 ? "00" : "30";
  return `${h}:${m}`;
});

export default function OwnerHours(){

    const [businesses,setBusinesses]= useState<OwnerBusiness[]>([]);
    const [businessId,setBusinessId]= useState<number | null>(null);
    const [hours,setHours]=useState<Availability[]>([]);
    const [loading,setLoading]=useState(true);
    const [error,setError]=useState("");

    const [editingDay,setEditingDay]=useState<number | null>(null);
    const [startTime,setStartTime]=useState("09:00");
    const [endTime,setEndTime]=useState("18:00");

    const [saving, setSaving] = useState(false);
    const [saveError, setSaveError] = useState("");
    const [isOpen, setIsOpen] = useState(true);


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
        setEditingDay(null);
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

    function openDay(value:number){
      const day = hours.find((h)=>h.dayOfWeek === value);
      setEditingDay(value);
      setIsOpen(Boolean(day));
      setStartTime(day ? day.startTime.slice(0, 5) : "09:00");
      setEndTime(day ? day.endTime.slice(0, 5) : "18:00");
      setSaveError("");
    }

    function cancelEdit(){
      setEditingDay(null);
      setSaveError("");
    }

    // async function saveDay() {
    //   if (businessId === null || editingDay === null || startTime >= endTime || saving) return;
    //   setSaving(true);
    //   setSaveError("");
    //   try {
    //     const list = await api<Availability[]>(`/businesses/${businessId}/availability`, {
    //       method: "PUT",
    //       body: JSON.stringify({ dayOfWeek: editingDay, startTime, endTime }),
    //     });
    //     setHours(list);
    //     setEditingDay(null);
    //   } catch (err) {
    //     setSaveError((err as Error).message);
    //   } finally {
    //     setSaving(false);
    //   }
    // }

    async function saveDay() {
      if (businessId === null || editingDay === null || saving) return;
      if (isOpen && startTime >= endTime) return;
    
      const alreadyClosed = !hours.some((h) => h.dayOfWeek === editingDay);
      if (!isOpen && alreadyClosed) {
        setEditingDay(null);
        return;
      }
    
      setSaving(true);
      setSaveError("");
      try {
        const list = isOpen
          ? await api<Availability[]>(`/businesses/${businessId}/availability`, {
              method: "PUT",
              body: JSON.stringify({ dayOfWeek: editingDay, startTime, endTime }),
            })
          : await api<Availability[]>(
              `/businesses/${businessId}/availability/${editingDay}`,
              { method: "DELETE" },
            );
        setHours(list);
        setEditingDay(null);
      } catch (err) {
        setSaveError((err as Error).message);
      } finally {
        setSaving(false);
      }
    }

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
                    aria-label="Business" 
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
              <div className="mt-6 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
                  <div className="rounded-2xl bg-white p-4 shadow-sm">
                  {hours.length === 0 && (
                     <p className="mb-3 rounded-xl bg-amber-50 p-4 text-sm text-amber-700">
                       No working hours set, so customers can't book yet.
                     </p>
                   )}

                   <ul className="divide-y divide-slate-100">
                    {DAYS.map( ({value,label})=>{
                      const day = hours.find((h) => h.dayOfWeek === value);
                      const selected = editingDay === value;
                      return(
                       <li
                        key={value}
                         className={
                           selected
                             ? "flex flex-wrap items-center gap-4 border-l-4 border-brand bg-blue-50 px-3 py-4"
                             : "flex flex-wrap items-center gap-4 px-3 py-4"
                         }>
                          <span className="w-32 font-semibold text-navy">{label}</span>
                            <span className={ day ? "inline-flex w-24 items-center gap-2 rounded-full bg-emerald-50 px-3 py-1.5 text-sm font-medium text-emerald-700"
                                : "inline-flex w-24 items-center gap-2 rounded-full bg-red-50 px-3 py-1.5 text-sm font-medium text-red-600"
                             }>
                            <span className="h-2 w-2 rounded-full bg-current" />
                             {day ? "Open" : "Closed"}
                          </span>
                         <span className="text-sm font-medium text-navy">
                         {day ? `${to12h(day.startTime)} – ${to12h(day.endTime)}` : "—"}
                         </span>
                        <button
                          type="button"
                          onClick={() => openDay(value)}
                          className="ml-auto inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-navy hover:bg-slate-50"
                        >
                          <Pencil size={14} /> Edit
                        </button>
                       </li>
                      )
                    })}
                   </ul>

                   <p className="mt-3 flex items-center gap-3 rounded-xl bg-blue-50 p-4 text-sm text-navy">
                    <Info size={18} className="shrink-0 text-brand" />
                    All services under this business will follow these working hours.
                  </p>
                  </div>

                  {editingDay !== null && (
                    <aside className="rounded-2xl bg-white p-5 shadow-sm">
                      <h2 className="text-lg font-bold text-navy">
                        Edit {DAYS.find((d) => d.value === editingDay)?.label || "this day's"} Hours
                      </h2>

                      <p className="mt-3 flex items-start gap-2 rounded-xl bg-blue-50 p-3 text-sm text-navy">
                        <Info size={16} className="mt-0.5 shrink-0 text-brand" />
                        Set one time range per day. Start time must be before end time.
                      </p>

                      <div className="mt-4 flex gap-2">
                      <button
                        type="button"
                        onClick={() => setIsOpen(true)}
                        className={
                          isOpen
                            ? "flex-1 rounded-full bg-emerald-50 px-3 py-2 text-sm font-medium text-emerald-700"
                            : "flex-1 rounded-full border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-navy"
                        }
                      >
                        Open
                      </button>
                      <button
                        type="button"
                        onClick={() => setIsOpen(false)}
                        className={
                          !isOpen
                            ? "flex-1 rounded-full bg-red-50 px-3 py-2 text-sm font-medium text-red-600"
                            : "flex-1 rounded-full border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-navy"
                        }
                      >
                        Closed
                      </button>
                    </div>

                    {isOpen ? (
                <>
                <div className="mt-4 grid grid-cols-2 gap-3">
                  <label className="text-sm font-medium text-navy">
                    Start Time
                    <select
                      aria-label="Start time"
                      value={startTime}
                      onChange={(e) => setStartTime(e.target.value)}
                      className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-navy"
                    >
                      {TIMES.map((t) => (
                        <option key={t} value={t}>{to12h(t)}</option>
                      ))}
                    </select>
                  </label>
                  <label className="text-sm font-medium text-navy">
                    End Time
                    <select
                      aria-label="End time"
                      value={endTime}
                      onChange={(e) => setEndTime(e.target.value)}
                      className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-navy"
                    >
                      {TIMES.map((t) => (
                        <option key={t} value={t}>{to12h(t)}</option>
                      ))}
                    </select>
                  </label>
                </div>
                    
                {startTime < endTime ? (
                  <p className="mt-4 flex items-center gap-2 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-700">
                    {DAYS.find((d) => d.value === editingDay)?.label} will be open from {to12h(startTime)} to {to12h(endTime)}
                  </p>
                ) : (
                  <p className="mt-4 rounded-xl bg-amber-50 p-3 text-sm text-amber-700">
                    Start time must be before end time.
                  </p>
                )}
              </>
            ) : (
              <p className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-600">
                {DAYS.find((d) => d.value === editingDay)?.label} will be closed. Customers can't book this day.
              </p>
            )}

        {saveError && (
          <p className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-600">{saveError}</p>
        )}

        <div className="mt-4 flex gap-3">
          <button
            type="button"
            onClick={cancelEdit}
            disabled={saving}
            className="flex-1 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-navy hover:bg-slate-50 disabled:opacity-60"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={saveDay}
            disabled={saving || (isOpen && startTime >= endTime)}
            className="flex-1 rounded-lg bg-navy px-4 py-2.5 text-sm font-semibold text-white hover:bg-navy/90 disabled:opacity-60"
          >
            {saving ? "Saving…" : "Save Changes"}
          </button>
        </div>
                    </aside>
                  )}
              </div>
            )}
        </div>
    )
}