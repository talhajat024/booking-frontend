import { ArrowDown,ArrowUp } from "lucide-react";
import type { LucideIcon } from "lucide-react";

type Props = {
    icon:LucideIcon;
    iconClass:string;
    label:string;
    value:string;
    changeText:string | null;
    up:boolean;
    color:string;
    sparkId:string;
}

function Sparkline({color,id}:{color:string,id:string}){
    return(
        <svg viewBox="0 0 100 40" className="h-12 w-28" aria-hidden="true">
        <defs>
            <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.25" />
            <stop offset="100%" stopColor={color} stopOpacity="0" />
            </linearGradient>
        </defs>

        <path
        d="M0 30 C10 22 18 28 30 20 S50 12 62 18 S82 6 100 8 L100 40 L0 40 Z"
        fill={`url(#${id})`}
        />
        <path
          d="M0 30 C10 22 18 28 30 20 S50 12 62 18 S82 6 100 8"
          fill="none"
          stroke={color}
          strokeWidth="2"
          strokeLinecap="round"
        />
        </svg>
    );
}

export default function StatCard({
    icon:Icon,
    iconClass,
    label,
    value,
    changeText,
    up,
    color,
    sparkId,
}:Props){
    return(
        <div className="rounded-2xl bg-white p-5 shadow-sm">
            <div className="flex items-start justify-between">
            <span className={`flex h-12 w-12 items-center justify-center rounded-full ${iconClass}`}>
                <Icon size={22}/>
            </span>
            <Sparkline color={color} id={sparkId}/>
            </div>

            <p className="mt-3 text-3xl font-bold text-navy">{value}</p>

            <div className="mt-1 flex items-center justify-between">
                <p className="text-sm text-slate-600">{label}</p>
                {changeText === null ? (<span className="text-sm text-slate-400">—</span>):(
                <span  className={
                up
                ? "inline-flex items-center gap-0.5 text-sm font-medium text-green-600"
                : "inline-flex items-center gap-0.5 text-sm font-medium text-red-600"
                }>
                    {up ? <ArrowUp size={14} /> : <ArrowDown size={14} />}
                    {changeText}
                    </span>
                )}
            </div>
        </div>
    )
}

