
import { Link, NavLink } from "react-router";

import {
    Ticket,
    LogOut,
    UserRound,
    ShieldCheck,
    CalendarDays,
    Bookmark,
    LayoutDashboard
} from "lucide-react";

function navClass({ isActive }) {
    return `flex shrink-0 items-center gap-2 rounded-xl
        px-3 py-2 text-sm font-medium transition
        ${isActive
            ? "bg-violet-100 text-violet-700"
            : "text-slate-600 hover:bg-slate-100"
        }`;
}

export default function Navbar({ user, onLogout }) {
    const isAdmin = user.role === "ADMIN";

    return (
        <header className="sticky top-0 z-40
            border-b border-slate-200
            bg-white/95 backdrop-blur">

            <nav className="mx-auto flex max-w-7xl
                flex-wrap items-center justify-between
                gap-4 px-5 py-4 lg:px-8">

                <Link to="/events"
                    className="flex items-center gap-2">

                    <div className="rounded-xl
                        bg-violet-600 p-2.5 text-white">

                        <Ticket size={23} />
                    </div>

                    <span className="text-2xl font-bold
                        tracking-tight text-slate-900">

                        Eventify<span className="text-violet-600">.</span>
                    </span>
                </Link>

                <div className="order-3 flex w-full
                    items-center gap-2 overflow-x-auto
                    lg:order-0 lg:w-auto">

                    <NavLink to="/events" className={navClass}>
                        <CalendarDays size={18} />
                        Explore Events
                    </NavLink>

                    <NavLink to="/bookings" className={navClass}>
                        <Bookmark size={18} />
                        My Bookings
                    </NavLink>

                    {isAdmin && (
                        <NavLink to="/admin" className={navClass}>
                            <LayoutDashboard size={18} />
                            Admin Panel
                        </NavLink>
                    )}

                </div>

                <div className="flex items-center gap-3">

                    <div className="flex items-center gap-2
                        rounded-xl bg-slate-100 px-3 py-2">

                        {isAdmin
                            ? <ShieldCheck size={18}
                                className="text-violet-600" />
                            : <UserRound size={18}
                                className="text-slate-500" />
                        }

                        <div className="hidden xl:block">

                            <p className="text-sm font-semibold">
                                {user.name}
                            </p>

                            <p className="text-xs text-slate-500">
                                {isAdmin
                                    ? "Administrator"
                                    : "Member"}
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={onLogout}
                        className="flex items-center gap-2
                            rounded-xl border
                            border-slate-200 px-3 py-2
                            text-sm font-medium text-slate-600
                            hover:bg-red-50 hover:text-red-600">

                        <LogOut size={18} />
                        Logout
                    </button>
                </div>

            </nav>
        </header>
    );
}
