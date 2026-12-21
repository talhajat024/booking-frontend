import { useState,useEffect } from "react";
import { CalendarDays,ChevronDown,DollarSign,Star,Users } from "lucide-react";
import { api } from "../api";
import { useAuth } from "../auth/AuthContext";
import { CURRENCY_SYMBOL } from "../price-units";
import type { OwnerStats } from "../types";
import StatCard from "../components/StatCard";

const PERIODS = [
    { value:7,label:"Last 7 Days"},
    { value: 30, label: "Last 30 Days" },
    { value: 90, label: "Last 90 Days" },
];

export default function OwnerDashboard(){
    const {user}=useAuth();
    const firstName= user?.name.split(" ")[0] ?? "";

    const [days,setDays] = useState(30);
    const [stats,setStats] = useState<OwnerStats | null>(null);
    const [loading,setLoading]= useState(true);
    const [error,setError]= useState("");

    useEffect(()=>{
        const controller = new AbortController();
        setLoading(true);
        setError("");

        api<OwnerStats>(`/bookings/owner/stats?days=${days}`,{signal:controller.signal,})
        .then(setStats)
        .catch((err)=>{
            if((err as Error).name === "AbortError") return;
            setError((err as Error).message);
        })
        .finally(()=>{
            if(!controller.signal.aborted) setLoading(false);
        });

        return ()=> controller.abort();
    },[days])

    function percentText(change:number | null):string | null {
        return change === null ? null : `${Math.abs(change)}%`;
    }

    return(
        <div>
            <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                    <h1 className="text-4xl font-bold text-navy">
                    Welcome back, {firstName}! <span aria-hidden="true">👋</span>
                    </h1>
                    <p className="mt-2 text-slate-600">
                     Here's how your business is performing today.
                    </p>
                </div>

                <label className="relative flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-navy shadow-sm">
                    <CalendarDays size={18} className="text-slate-600" />
                    <select value={days} onChange={(e)=> setDays(Number(e.target.value))}
                    aria-label="Period"
                    className="appearance-none bg-transparent pr-6 font-medium outline-none">
                        {PERIODS.map((p)=>(
                            <option key={p.value} value={p.value}>{p.label}</option>
                        ))}
                    </select>
                     <ChevronDown
                     size={16}
                    className="pointer-events-none absolute right-3 text-slate-500"
                    />
                </label>
            </div>

            {error && <p className="mt-6 text-red-600">{error}</p>}
            {loading && !stats && (
            <div className="mt-6 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
              {[0, 1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="h-36 animate-pulse rounded-2xl bg-white shadow-sm"
                />
              ))}
            </div>
            )}

            {stats && (
            <div
            className={
                loading
                  ? "mt-6 grid gap-5 opacity-60 transition sm:grid-cols-2 xl:grid-cols-4"
                  : "mt-6 grid gap-5 transition sm:grid-cols-2 xl:grid-cols-4"
              }
            >
            <StatCard
                icon={CalendarDays}
                iconClass="bg-blue-100 text-brand"
                label="Total Bookings"
                value={String(stats.totalBookings.value)}
                changeText={percentText(stats.totalBookings.change)}
                up={(stats.totalBookings.change ?? 0) >= 0}
                color="#2563eb"
                sparkId="spark-bookings"
            />

            <StatCard
            icon={DollarSign}
            iconClass="bg-teal text-white"
            label="Total Earnings"
            value={`${CURRENCY_SYMBOL}${stats.totalEarnings.value.toLocaleString("en-US", { maximumFractionDigits: 2 })}`}
            changeText={percentText(stats.totalEarnings.change)}
            up={(stats.totalEarnings.change ?? 0) >= 0}
            color="#1b9aaa"
            sparkId="spark-earnings"
          />

          <StatCard
            icon={Users}
            iconClass="bg-violet-100 text-violet-600"
            label="Total Customers"
            value={String(stats.totalCustomers.value)}
            changeText={percentText(stats.totalCustomers.change)}
            up={(stats.totalCustomers.change ?? 0) >= 0}
            color="#8b5cf6"
            sparkId="spark-customers"
          />

          <StatCard
            icon={Star}
            iconClass="bg-amber-100 text-amber-500"
            label="Average Rating"
            value={
              stats.averageRating.value === null
                ? "—"
                : stats.averageRating.value.toFixed(1)
            }
            changeText={
              stats.averageRating.change === null
                ? null
                : Math.abs(stats.averageRating.change).toFixed(1)
            }
            up={(stats.averageRating.change ?? 0) >= 0}
            color="#f59e0b"
            sparkId="spark-rating"
          />
    
            </div>
            )}
        </div>
    )

}
