import { Area,CartesianGrid,ComposedChart,Legend,Line,ResponsiveContainer,Tooltip,XAxis,YAxis } from "recharts";
import type { OwnerChart } from "../types";

function bucketLabel(date:string,days:number):string{
    const [y,m,d]= date.split("-").map(Number);
    return new Date(y,m-1,d).toLocaleDateString(
        "en-US",
        days === 7 ? {weekday:"short"}:{month:"short",day:"numeric"},
    );
}

export default function BookingChart({chart}:{chart:OwnerChart}){
    const data = chart.points.map((p)=> ({...p,label:bucketLabel(p.date,chart.days)}));
    const isEmpty = chart.points.every((p)=> p.bookings === 0 && p.prevBookings === 0);

    if(isEmpty){
        return <p className="py-20 text-center text-sm text-slate-500">No bookings in this period yet.</p>;
    }

    return (
        <div className="h-72">
        <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={data} margin={{ top: 8, right: 8, left: -24, bottom: 0 }}>
          <CartesianGrid stroke="#e2e8f0" vertical={false} />
          <XAxis dataKey="label" tickLine={false} axisLine={false} fontSize={12} />
          <YAxis allowDecimals={false} tickLine={false} axisLine={false} fontSize={12} />
          <Tooltip />
          <Legend />
          <Area type="monotone" dataKey="bookings" name="This period" stroke="#2563eb" strokeWidth={2} fill="#2563eb" fillOpacity={0.1} />
          <Line type="monotone" dataKey="prevBookings" name="Previous period" stroke="#94a3b8" strokeWidth={2} strokeDasharray="5 5" dot={false} />
        </ComposedChart>
      </ResponsiveContainer>
        </div>
    )
}

