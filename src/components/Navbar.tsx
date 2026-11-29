import { useEffect,useRef,useState } from "react";
import { Link,NavLink,useNavigate } from "react-router-dom";

import {
  LayoutGrid,
  CalendarDays,
  User,
  Heart,
  Settings,
  LogOut,
  ChevronDown,
  Search,
  Bell,
} from "lucide-react";
import { useAuth } from "../auth/AuthContext";
import logo from "../assets/servora-logo.svg";

export default function Navbar(){

    const {user,logout} = useAuth();
    const [open,setOpen] = useState(false);
    const menuRef = useRef<HTMLDivElement>(null);

    const navigate = useNavigate();
    const [query, setQuery] = useState("");
    const [bellOpen, setBellOpen] = useState(false);
    const searchRef = useRef<HTMLInputElement>(null);
    const bellRef = useRef<HTMLDivElement>(null);

    useEffect(()=>{
        function onMouseDown(e:MouseEvent){
          const t = e.target as Node;
            if (menuRef.current && !menuRef.current.contains(t)) setOpen(false);
            if (bellRef.current && !bellRef.current.contains(t)) setBellOpen(false);
        }
         function onKeyDown(e: KeyboardEvent) {
          //  console.log("Logged in as an owner");
          if (e.key === "Escape") {
            setOpen(false);
            setBellOpen(false);
          }
          if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k" ) {
            e.preventDefault(); // stop the browser's own Ctrl+K
            searchRef.current?.focus();
          }
        }
        document.addEventListener("mousedown", onMouseDown);
        document.addEventListener("keydown", onKeyDown);
        return () => {
      document.removeEventListener("mousedown", onMouseDown);
      document.removeEventListener("keydown", onKeyDown);
    };
    },[])

    if(!user) return null;

    const isOwner = user.role === 'owner';
    const home = isOwner ? '/owner' : '/services';

    const links = isOwner
    ? [{ to: "/owner", label: "Dashboard", icon: LayoutGrid }]
    : [
        { to: "/services", label: "Browse Services", icon: LayoutGrid },
        { to: "/bookings", label: "My Bookings", icon: CalendarDays },
      ];

      const menuItems = isOwner
    ? [
        { to: "/profile", label: "My Profile", icon: User },
        { to: "/settings", label: "Account Settings", icon: Settings },
      ]
    : [
        { to: "/profile", label: "My Profile", icon: User },
        { to: "/bookings", label: "My Bookings", icon: CalendarDays },
        { to: "/favorites", label: "My Favorites", icon: Heart },
        { to: "/settings", label: "Account Settings", icon: Settings },
      ];

    const initials = user.name
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

    function onSearch(e:React.FormEvent){
      e.preventDefault();
      const q= query.trim();
      navigate(q ? `/services?q=${encodeURIComponent(q)}` : "/services");
    }

    return(
        <header className="mx-4 mt-4 rounded-2xl bg-white shadow-sm">
      <div className="flex h-16 items-center gap-4 px-5">
        <Link to={home} className="flex shrink-0 items-center">
          <img src={logo} alt="Servora" className="h-10 w-auto" />
        </Link>

        <div className="hidden h-8 w-px bg-slate-200 md:block" />
        <nav className="hidden items-center gap-2 md:flex">
          {links.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition ${
                  isActive
                    ? "bg-blue-50 text-brand"
                    : "text-slate-700 hover:bg-slate-100"
                }`
              }
            >
              <Icon size={18} /> {label}
            </NavLink>
          ))}
        </nav>

        {isOwner ? (
        <div className="flex-1" />
        ) : (
          <form onSubmit={onSearch} className="hidden flex-1 lg:block">
            <div className="mx-auto flex max-w-md items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-4 py-2 focus-within:border-brand">
            <Search size={18} className="text-slate-500" />
            <input
              ref={searchRef}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search services..."
              className="w-full bg-transparent text-sm outline-none placeholder:text-slate-400"
            />
            <kbd className="rounded border border-slate-300 bg-white px-1.5 py-0.5 text-xs text-slate-500">
              Ctrl K
            </kbd>
          </div>
          </form>

        )}

        {/* {isOwner ? null : null} */}
<div ref={bellRef} className="relative ml-auto lg:ml-0">
  <button
    onClick={() => setBellOpen((o) => !o)}
    className="relative rounded-full p-2 text-slate-600 hover:bg-slate-100"
    aria-label="Notifications"
  >
    <Bell size={20} />
    <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-red-500" />
  </button>

  {bellOpen && (
    <div className="absolute right-0 z-20 mt-2 w-72 rounded-xl bg-white p-4 shadow-lg ring-1 ring-slate-100">
      <p className="text-sm font-semibold text-navy">Notifications</p>
      <p className="mt-2 text-sm text-slate-500">No notifications yet</p>
    </div>
  )}
</div>

        <div className="h-8 w-px bg-slate-200" />

        <div ref={menuRef} className="relative">
          <button
            onClick={() => setOpen((o) => !o)}
            className="flex items-center gap-2 rounded-full py-1 pl-1 pr-3 hover:bg-slate-100"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand text-sm font-semibold text-white">
              {initials}
            </span>
            <span className="hidden text-sm font-medium text-navy sm:block">
              {user.name}
            </span>
            <ChevronDown size={16} className="text-slate-500" />
          </button>

          {open && (
            <div className="absolute right-0 z-20 mt-2 w-56 rounded-xl bg-white p-2 shadow-lg ring-1 ring-slate-100">
              {menuItems.map(({ to, label, icon: Icon }) => (
                <Link
                  key={label}
                  to={to}
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-navy hover:bg-slate-50"
                >
                  <Icon size={18} /> {label}
                </Link>
              ))}
              <div className="my-2 h-px bg-slate-100" />
              <button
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
    )
}