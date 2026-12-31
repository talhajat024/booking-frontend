import {  useEffect,useState } from "react";
import { X } from "lucide-react";
import { api } from "../api";
import { formatDate,formatTime,to12h,todayLocal } from "../format";
import type { Booking,BookingListItem,Slot } from "../types";

type Props = {
    booking: Pick<BookingListItem, "id" | "serviceName" | "startTime">;
    onClose: () => void;
    onRescheduled: (updated: Booking) => void;
}

export default function RescheduleBookingModal({booking:b,onClose,onRescheduled}:Props){

    const [date,setDate]= useState(b.startTime.slice(0,10));
    const [slots,setSlots]= useState<Slot[]>([]);
    const [selected,setSelected]= useState<string | null>(null);
    const [loading,setLoading]= useState(true);
    const [loadError,setLoadError]=useState("");
    const [submitting,setSubmitting]=useState(false);
    const [saveError,setSaveError]=useState("");
    const [refreshKey,setRefreshKey]=useState(0);

    useEffect(()=>{
        setSelected(null);
        setLoadError("");
        if(!date){
            setSlots([]);
            setLoading(false);
            return;
        }

        const controller = new AbortController();
        setLoading(true);
        api<Slot[]>(`/bookings/${b.id}/reschedule-slots?date=${date}`, { signal: controller.signal })
        .then(setSlots)
      .catch((err) => {
        if ((err as Error).name === "AbortError") return;
        setSlots([]);
        setLoadError((err as Error).message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
      return ()=> controller.abort();
    },[b.id,date,refreshKey])

    // hide the time the booking already has
    const options = slots.filter((s) => `${date} ${s.start}` !== b.startTime.slice(0, 16));

    async function handleConfirm() {
        if (!selected) return;
        setSubmitting(true);
        setSaveError("");
        try {
          const updated = await api<Booking>(`/bookings/${b.id}/reschedule`, {
          method: "PATCH",
          body: JSON.stringify({ startTime: `${date} ${selected}` }),
        });
        onRescheduled(updated);
        } catch (err) {
          setSaveError((err as Error).message);
          setSubmitting(false);
          setRefreshKey((k) => k + 1); // the slot may have just been taken
        }   
    }

    return (
        <div className="fixed inset-0 z-30 flex items-center justify-center bg-navy/40 p-4">
      <div role="dialog" aria-modal="true" aria-labelledby="reschedule-title"
        className="max-h-full w-full max-w-md overflow-y-auto rounded-2xl bg-white p-6 shadow-lg">
        <div className="flex items-start justify-between gap-3">
          <h2 id="reschedule-title" className="text-xl font-bold text-navy">Reschedule booking</h2>
          <button type="button" onClick={onClose} disabled={submitting} aria-label="Close"
            className="rounded-full p-1 text-slate-500 hover:bg-slate-100 disabled:opacity-50">
            <X size={18} />
          </button>
        </div>

        <p className="mt-2 text-sm text-slate-600">
          {b.serviceName}, now {formatDate(b.startTime)} at {formatTime(b.startTime)}
        </p>

        <label htmlFor="reschedule-date" className="mt-4 mb-1 block text-sm font-medium text-navy">
          New date
        </label>
        <input id="reschedule-date" type="date" value={date} min={todayLocal()}
          onChange={(e) => { setDate(e.target.value); setSaveError(""); }}
          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-navy" />

        <div className="mt-4">
          {loading && <p className="text-sm text-slate-500">Loading slots…</p>}
          {loadError && <p className="text-sm text-red-600">{loadError}</p>}
          {!loading && !loadError && options.length === 0 && (
            <p className="text-sm text-slate-500">No free slots on this day.</p>
          )}
          {!loading && options.length > 0 && (
            <div className="grid grid-cols-3 gap-2">
              {options.map((s) => (
                <button key={s.start} type="button" aria-pressed={selected === s.start}
                  onClick={() => setSelected(s.start)}
                  className={
                    selected === s.start
                      ? "rounded-lg border border-navy bg-navy px-2 py-2 text-xs font-medium text-white"
                      : "rounded-lg border border-slate-200 bg-white px-2 py-2 text-xs font-medium text-navy hover:border-brand"
                  }>
                  {to12h(s.start)}
                </button>
              ))}
            </div>
          )}
        </div>

        {saveError && <p className="mt-3 text-sm text-red-600">{saveError}</p>}

        <button type="button" onClick={handleConfirm} disabled={!selected || submitting}
          className="mt-5 w-full rounded-lg bg-navy px-4 py-3 text-sm font-semibold text-white disabled:opacity-60">
          {submitting ? "Saving…" : "Confirm new time"}
        </button>
      </div>
    </div>

    )
}



