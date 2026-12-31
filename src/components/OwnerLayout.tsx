import { useEffect, useRef, useState } from "react";
import { Link, NavLink, Outlet } from "react-router-dom";
import {
  Bell,
  CalendarDays,
  ChevronDown,
  CircleHelp,
  Crown,
  LayoutDashboard,
  LayoutGrid,
  LogOut,
  Settings,
  Star,
  User,
  Users,
  Wallet,
} from "lucide-react";

import type { LucideIcon } from "lucide-react";
import { useAuth } from "../auth/AuthContext";
import logo from "../assets/servora-logo.svg";
import SidebarIllustration from "./SidebarIllustration";
import { api } from "../api";
import type { OwnerStats } from "../types";

export type OwnerLayoutContext = { refreshBadge: () => void };

type NavItem = {
  to: string;
  label: string;
  icon: LucideIcon;
  end?: boolean;
};

const NAV: NavItem[] = [
  { to: "/owner", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/owner/services", label: "Services", icon: LayoutGrid },
  { to: "/owner/bookings", label: "Bookings", icon: CalendarDays },
  { to: "/owner/customers", label: "Customers", icon: Users },
  { to: "/owner/reviews", label: "Reviews", icon: Star },
  { to: "/owner/earnings", label: "Earnings", icon: Wallet },
  { to: "/owner/profile", label: "Profile", icon: User },
  { to: "/owner/settings", label: "Settings", icon: Settings },
  { to: "/owner/help", label: "Help", icon: CircleHelp },
];

export default function OwnerLayout() {
  const { user, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onMouseDown(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    }
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setMenuOpen(false);
    }
    document.addEventListener("mousedown", onMouseDown);
    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.removeEventListener("mousedown", onMouseDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  const [upcoming, setUpcoming] = useState(0);
  const [badgeKey, setBadgeKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    api<OwnerStats>("/bookings/owner/stats?days=30", {
      signal: controller.signal,
    })
      .then((s) => setUpcoming(s.upcomingBookings))
      .catch(() => setUpcoming(0));
    return () => controller.abort();
  }, [badgeKey]);

  if (!user) return null;

  const initials = user.name
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <div className="flex min-h-screen bg-surface">
      <aside className="relative hidden w-60 shrink-0 flex-col overflow-hidden border-r border-slate-200 bg-white p-4 lg:flex">
        <Link to="/owner" className="mb-6 block">
          <img src={logo} alt="Servora" className="-ml-2.5 h-12 w-auto" />
        </Link>

        <nav className="space-y-1" aria-label="Owner navigation">
          {NAV.map(({ to, label, icon: Icon, end }) => {
            const badge = to === "/owner/bookings" ? upcoming : 0;
            return (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  isActive
                    ? "relative flex items-center gap-3 rounded-lg bg-blue-50 px-3 py-2.5 text-sm font-medium text-brand before:absolute before:-left-4 before:top-0 before:h-full before:w-1 before:rounded-r before:bg-brand"
                    : "relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-slate-600 hover:bg-slate-50 hover:text-navy"
                }
              >
                <Icon size={18} />
                <span className="flex-1">{label}</span>
                {badge > 0 && (
                  <span className="rounded-full bg-red-500 px-2 py-0.5 text-xs font-semibold text-white">
                    {badge}
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>

        <div className="my-4 h-px bg-slate-200" />
        {/* DEMO: there are no plans or payments */}
        <div className="rounded-xl bg-surface p-4 text-center">
          <p className="flex items-center justify-center gap-2 text-sm font-semibold text-navy">
            <Crown size={18} className="text-amber-500" /> Upgrade Plan
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Get more features and grow your business.
          </p>
          <button
            type="button"
            title="Coming soon"
            className="mt-3 w-full rounded-lg bg-navy px-3 py-2 text-sm font-semibold text-white hover:bg-navy/90"
          >
            Upgrade Now
          </button>
        </div>

        <div className="pointer-events-none mt-auto h-32 w-full pt-4">
          <SidebarIllustration />
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-16 items-center gap-4 border-b border-slate-200 bg-white px-6">
          <Link to="/owner" className="lg:hidden">
            <img src={logo} alt="Servora" className="-ml-2.5 h-12 w-auto" />
          </Link>

          <div className="ml-auto flex items-center gap-4">
            {/* DEMO: no notifications backend yet */}
            <button
              type="button"
              title="Coming soon"
              aria-label="Notifications"
              className="relative rounded-full p-2 text-slate-600 hover:bg-slate-100"
            >
              <Bell size={22} />
              <span className="absolute right-0.5 top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[10px] font-semibold text-white">
                3
              </span>
            </button>

            <div className="h-8 w-px bg-slate-200" />

            <div ref={menuRef} className="relative">
              <button
                type="button"
                onClick={() => setMenuOpen((o) => !o)}
                aria-expanded={menuOpen}
                className="flex items-center gap-3 rounded-full py-1 pl-1 pr-2 hover:bg-slate-50"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-brand text-sm font-semibold text-white">
                  {initials}
                </span>
                <span className="hidden text-left leading-tight sm:block">
                  <span className="block text-sm font-semibold text-navy">
                    {user.name}
                  </span>
                  <span className="block text-xs text-slate-500">
                    Business Owner
                  </span>
                </span>
                <ChevronDown size={16} className="text-slate-500" />
              </button>

              {menuOpen && (
                <div className="absolute right-0 z-20 mt-2 w-48 rounded-xl bg-white p-2 shadow-lg ring-1 ring-slate-100">
                  <button
                    type="button"
                    onClick={logout}
                    className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-red-600 hover:bg-red-50"
                  >
                    <LogOut size={18} /> Log out
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <nav
          aria-label="Owner navigation"
          className="flex gap-2 overflow-x-auto border-b border-slate-200 bg-white px-6 py-3 lg:hidden"
        >
          {NAV.map(({ to, label, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                isActive
                  ? "whitespace-nowrap rounded-full bg-navy px-4 py-2 text-sm font-medium text-white"
                  : "whitespace-nowrap rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-600"
              }
            >
              {label}
            </NavLink>
          ))}
        </nav>

        <main className="w-full flex-1 p-6 lg:p-8">
          {/* <Outlet /> */}
          <Outlet context={{ refreshBadge: () => setBadgeKey((k) => k + 1) } satisfies OwnerLayoutContext} />
        </main>
      </div>
    </div>
  );
}
