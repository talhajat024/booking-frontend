import { CalendarDays, CircleCheck, LayoutGrid, X } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { BookingStatus } from "../types";

export type BookingFilter = "all" | BookingStatus;

const ITEMS: {value:BookingFilter;label:string; icon:LucideIcon}[]= 
[
    {value:"all",label:"All Bookings",icon:LayoutGrid},
    {value:"upcoming",label:"Upcoming",icon:CalendarDays},
    {value:"completed",label:"Completed",icon:CircleCheck},
    {value:"cancelled",label:"Cancelled",icon:X}
];

type Props = {
    counts:Record<BookingFilter,number>;
    active:BookingFilter;
    onSelect:(filter:BookingFilter)=> void;
};

export default function BookingsSidebar({counts,active,onSelect}:Props){
    return(
        <aside className="h-fit rounded-2xl bg-white p-3 shadow-sm">
            <nav aria-label="Booking filters" className="space-y-1">

            {ITEMS.map(({value,label,icon:Icon})=>{
                const isActive = active === value;
                return(
                    <button  
                      key={value}
                      type="button"
                      aria-pressed={isActive}
                      onClick={() => onSelect(value)}
                      className={
                        isActive
                          ? "flex w-full items-center gap-3 rounded-lg bg-blue-50 px-3 py-2.5 text-sm font-medium text-brand"
                          : "flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-slate-600 hover:bg-slate-50"
                      }>
                    <Icon size={18} />
                       <span className="flex-1 text-left">{label}</span>
                       <span
                         className={
                           isActive
                             ? "rounded-full bg-brand px-2 py-0.5 text-xs font-semibold text-white"
                             : "rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600"
                         }
                       >
                         {counts[value]}
                       </span>
                    </button>
                )
            })}
            </nav>
        </aside>
    )
}






