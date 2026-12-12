
import { useEffect, useState } from "react";

import {
    CalendarDays,
    MapPin,
    Ticket,
    Music,
    Trophy,
    Laptop,
    Theater,
    LoaderCircle,
    CalendarX
} from "lucide-react";

import api, { authHeaders } from "../services/api";
import getError from "../utils/getError";

const categoryStyles = {
    concert: {
        Icon: Music,
        background: "from-violet-600 to-fuchsia-500"
    },
    conference: {
        Icon: Laptop,
        background: "from-blue-600 to-cyan-500"
    },
    sports: {
        Icon: Trophy,
        background: "from-emerald-600 to-teal-500"
    },
    theatre: {
        Icon: Theater,
        background: "from-orange-500 to-rose-500"
    }
};

export default function EventsPage({ token, user }) {
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        let active = true;

        async function fetchEvents() {
            try {
                const response = await api.get(
                    "/events",
                    authHeaders(token)
                );

                if (active) {
                    setEvents(response.data.events);
                }
            } catch (err) {
                if (active) {
                    setError(getError(err));
                }
            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        }

        fetchEvents();

        return () => {
            active = false;
        };
    }, [token]);

    return (
        <main className="mx-auto max-w-7xl px-5 py-8 lg:px-8">

            {/* Hero section */}
            <section className="relative overflow-hidden
                rounded-3xl bg-gradient-to-r from-[#241450]
                to-violet-700 px-8 py-12 text-white md:p-12">

                <div className="absolute -right-16 -top-24
                    h-72 w-72 rounded-full bg-white/10">
                </div>

                <div className="relative">

                    <span className="inline-flex items-center
                        gap-2 rounded-full bg-white/15
                        px-4 py-2 text-xs font-medium">

                        <Ticket size={15} />
                        YOUR NEXT EXPERIENCE
                    </span>

                    <h1 className="mt-5 max-w-2xl text-4xl
                        font-bold leading-tight md:text-5xl">

                        Discover events.
                        <span className="block text-violet-200">
                            Create memories.
                        </span>
                    </h1>

                    <p className="mt-4 max-w-xl text-violet-100">
                        Welcome, {user.name}! Explore upcoming
                        concerts, conferences, sports and more.
                    </p>

                </div>
            </section>

            <div className="mb-6 mt-10 flex items-end
                justify-between gap-3">

                <div>
                    <h2 className="text-2xl font-bold text-slate-900">
                        Upcoming events
                    </h2>

                    <p className="mt-1 text-sm text-slate-500">
                        Find your next unforgettable experience.
                    </p>
                </div>

                <span className="rounded-full bg-violet-100
                    px-4 py-2 text-sm font-medium text-violet-700">

                    {events.length} events
                </span>
            </div>

            {loading && (
                <div className="flex justify-center py-20">
                    <LoaderCircle size={34}
                        className="animate-spin text-violet-600" />
                </div>
            )}

            {error && (
                <div role="alert"
                    className="rounded-xl border border-red-200
                        bg-red-50 p-4 text-sm text-red-700">

                    {error}
                </div>
            )}

            {!loading && !error && events.length === 0 && (
                <div className="rounded-2xl border
                    border-dashed border-slate-300
                    bg-white py-16 text-center">

                    <CalendarX size={42}
                        className="mx-auto text-slate-400" />

                    <h3 className="mt-4 font-semibold">
                        No upcoming events
                    </h3>

                    <p className="mt-2 text-sm text-slate-500">
                        New events will appear here when added.
                    </p>
                </div>
            )}

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">

                {events.map(event => {
                    const style =
                        categoryStyles[event.category.toLowerCase()] || {
                            Icon: Ticket,
                            background: "from-slate-700 to-slate-500"
                        };

                    const Icon = style.Icon;

                    return (
                        <article key={event.id}
                            className="overflow-hidden rounded-2xl
                                border border-slate-200 bg-white
                                shadow-sm transition hover:shadow-lg">

                            <div className={`relative flex h-44
                                items-center justify-center
                                bg-gradient-to-br ${style.background}`}>

                                <Icon size={65}
                                    className="text-white/80" />

                                <span className="absolute left-4 top-4
                                    rounded-full bg-white/90 px-3 py-1
                                    text-xs font-semibold text-slate-700">

                                    {event.category}
                                </span>

                            </div>

                            <div className="p-5">

                                <p className="text-xs font-semibold
                                    tracking-wide text-violet-600">
                                    {event.eventCode}
                                </p>

                                <h3 className="mt-2 text-xl
                                    font-bold text-slate-900">

                                    {event.name}
                                </h3>

                                <div className="mt-4 space-y-3
                                    text-sm text-slate-500">

                                    <div className="flex items-center gap-2">
                                        <CalendarDays size={17} />

                                        {new Date(
                                            event.dateTime
                                        ).toLocaleString("en-IN", {
                                            dateStyle: "medium",
                                            timeStyle: "short"
                                        })}
                                    </div>

                                    <div className="flex items-center gap-2">
                                        <MapPin size={17} />
                                        {event.venue}
                                    </div>

                                    <div className="flex items-center gap-2">
                                        <Ticket size={17} />
                                        {event.availableSeats} seats available
                                    </div>
                                </div>

                                <div className="mt-5 flex items-center
                                    justify-between border-t
                                    border-slate-100 pt-4">

                                    <div>
                                        <p className="text-xs text-slate-500">
                                            Per ticket
                                        </p>

                                        <p className="text-2xl font-bold">
                                            ₹{event.ticketPrice.toLocaleString(
                                                "en-IN"
                                            )}
                                        </p>
                                    </div>

                                    <span className={`rounded-full px-3
                                        py-1 text-xs font-semibold
                                        ${event.availableSeats > 0
                                            ? "bg-emerald-50 text-emerald-700"
                                            : "bg-red-50 text-red-700"}`}>

                                        {event.availableSeats > 0
                                            ? "Available"
                                            : "Sold out"}
                                    </span>
                                </div>

                            </div>
                        </article>
                    );
                })}
            </div>

        </main>
    );
}
