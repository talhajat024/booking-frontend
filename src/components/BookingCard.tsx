import { useEffect,useState } from "react";
import { ArrowRight,CalendarDays,ShieldCheck } from "lucide-react";
import { api } from "../api";
import type {Slot,Booking} from '../types';
import { to12h } from "../format";

type Props = {serviceId:number};

function todayLocal():string{
    const n = new Date();
    const p = (v:number) => String(v).padStart(2,"0");
    console.log(`${n.getFullYear()}-${p(n.getMonth() + 1)}-${p(n.getDate())}`);
    return `${n.getFullYear()}-${p(n.getMonth() + 1)}-${p(n.getDate())}`;
}


export default function BookingCard({serviceId}:Props){

    const [date,setDate] = useState(todayLocal);
    const [slots,setSlots]= useState<Slot[]>([]);
    const [selected,setSelected] = useState<string | null>(null);
    const [loading,setLoading]= useState(false);
    const [error,setError] = useState("");

    const [booking, setBooking] = useState(false);
    const [bookError, setBookError] = useState("");
    const [success, setSuccess] = useState("");
    const [refreshKey, setRefreshKey] = useState(0);

    useEffect(()=>{
        if(!date) return;
        const controller = new AbortController();
        setLoading(true);
        setError("");
        setSelected(null);

        api<Slot[]>(`/bookings/slots?serviceId=${serviceId}&date=${date}`, {
      signal: controller.signal,
    }).then(setSlots)
    .catch((err)=>{
        if ((err as Error).name === "AbortError") return;
        setSlots([]);
        setError((err as Error).message);
    })
    .finally(()=>{
        if (!controller.signal.aborted) setLoading(false);
    })
    return ()=> controller.abort();
    },[serviceId,date,refreshKey])

    function onDateChange(e:React.ChangeEvent<HTMLInputElement>){
        setDate(e.target.value);
        setBookError("");
        setSuccess("");
    }

    async function handleBook() {
        if(!selected) return;
        const bookedDate = date;
        const bookedTime = selected;
        setBooking(true);
        setBookError("");
        setSuccess("");

        try{
            await api<Booking>("/bookings", {
              method: "POST",
              body: JSON.stringify({
                serviceId,
                startTime: `${bookedDate} ${bookedTime}`,
              }),
            });
            setSuccess(`Booked for ${bookedDate} at ${to12h(bookedTime)}.`);
        }
        catch(err){
            setBookError((err as Error).message);
        }
        finally{
            setBooking(false);
            setRefreshKey((k)=> k+1); // reload slots: the booked or taken slot drops out
        }
    }

    return(
        <aside className="h-fit rounded-2xl bg-white p-5 shadow-sm">
             <h2 className="text-xl font-bold text-navy">Book This Service</h2>

      <label
        htmlFor="booking-date"
        className="mt-4 mb-1 flex items-center gap-2 text-sm font-medium text-navy"
      >
        <CalendarDays size={16} /> Select Date
      </label>

      <input id="booking-date"
        type="date"
        value={date}
        min={todayLocal()}
        onChange={onDateChange}
        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-navy outline-none focus:border-brand focus:ring-2 focus:ring-brand/20" />

        <p className="mt-4 mb-2 text-sm font-medium text-navy">Select Time</p>

        {loading && <p className="text-sm text-slate-500">Loading slots…</p>}
         {error && <p className="text-sm text-red-600">{error}</p>}
         {!loading && !error && slots.length === 0 && (
           <p className="text-sm text-slate-500">No free slots on this day.</p>
         )}

         {!loading && slots.length > 0 && (
            <div className="grid grid-cols-3 gap-2">
          {slots.map((s) => (
            <button
              key={s.start}
              type="button"
              aria-pressed={selected === s.start}
              onClick={() => setSelected(s.start)}
              className={
                selected === s.start
                  ? "rounded-lg border border-navy bg-navy px-2 py-2 text-xs font-medium text-white"
                  : "rounded-lg border border-slate-200 bg-white px-2 py-2 text-xs font-medium text-navy hover:border-brand"
              }
            >
              {to12h(s.start)}
            </button>
          ))}
        </div>
         )}

        <button
          type="button"
          onClick={handleBook}
          disabled={!selected || booking}
          className="mt-5 flex w-full items-center justify-center gap-2 rounded-lg bg-navy px-4 py-3 text-sm font-semibold text-white transition hover:bg-navy/90 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {booking ? "Booking…" : <>Book Now <ArrowRight size={16} /></>}
        </button>
            
        {bookError && <p className="mt-3 text-sm text-red-600">{bookError}</p>}
        {success && (
          <p className="mt-3 rounded-lg bg-green-50 p-3 text-sm font-medium text-green-700">
            {success}
          </p>
        )}

      <p className="mt-3 flex items-center justify-center gap-1.5 text-xs text-slate-500">
        <ShieldCheck size={14} /> Secure and safe booking
      </p>

        </aside>
    )
}





