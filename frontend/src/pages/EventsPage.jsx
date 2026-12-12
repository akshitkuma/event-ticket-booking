
import { useEffect, useState } from "react";

import {
    Ticket,
    Search,
    SlidersHorizontal,
    RotateCcw,
    LoaderCircle,
    CalendarX,
    CheckCircle2
} from "lucide-react";

import api, { authHeaders } from "../services/api";
import getError from "../utils/getError";

import EventCard from "../components/EventCard";
import BookingModal from "../components/BookingModal";

const emptyFilters = {
    name: "",
    venue: "",
    category: "",
    minPrice: "",
    maxPrice: "",
    startDate: "",
    endDate: ""
};

const inputClass =
    "w-full rounded-xl border border-slate-200 " +
    "bg-white px-3 py-2.5 text-sm outline-none " +
    "focus:border-violet-500 focus:ring-2 " +
    "focus:ring-violet-100";

export default function EventsPage({ token, user }) {
    const [events, setEvents] = useState([]);
    const [filters, setFilters] = useState(emptyFilters);
    const [query, setQuery] = useState({});
    const [loading, setLoading] = useState(true);

    const [error, setError] = useState("");
    const [filterError, setFilterError] = useState("");
    const [success, setSuccess] = useState("");

    const [selectedEvent, setSelectedEvent] = useState(null);

    const [now, setNow] = useState(Date.now);

    useEffect(() => {
        const timer = setInterval(() => {
            setNow(Date.now());
        }, 1000);

        return () => clearInterval(timer);
    }, []);

    useEffect(() => {
        let active = true;

        async function fetchEvents() {
            try {
                const hasFilters =
                    Object.keys(query).length > 0;

                const response = await api.get(
                    hasFilters
                        ? "/events/search"
                        : "/events",
                    hasFilters
                        ? {
                            ...authHeaders(token),
                            params: query
                        }
                        : authHeaders(token)
                );

                if (active) {
                    setEvents(response.data.events);
                    setError("");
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

    }, [token, query]);

    function handleFilterChange(e) {
        setFilters(previous => ({
            ...previous,
            [e.target.name]: e.target.value
        }));
    }

    function handleSearch(e) {
        e.preventDefault();

        setFilterError("");

        if (
            filters.minPrice !== "" &&
            filters.maxPrice !== "" &&
            Number(filters.minPrice) > Number(filters.maxPrice)
        ) {
            setFilterError(
                "Minimum price cannot exceed maximum price."
            );
            return;
        }

        if (
            filters.startDate &&
            filters.endDate &&
            filters.startDate > filters.endDate
        ) {
            setFilterError(
                "Start date cannot be after end date."
            );
            return;
        }

        const params = {};

        for (const [key, value] of Object.entries(filters)) {
            if (value.trim() !== "") {
                params[key] = value.trim();
            }
        }

        // Convert selected local dates into UTC timestamps
        if (params.startDate) {
            params.startDate = new Date(
                `${params.startDate}T00:00:00`
            ).toISOString();
        }

        if (params.endDate) {
            params.endDate = new Date(
                `${params.endDate}T23:59:59.999`
            ).toISOString();
        }

        setSuccess("");
        setError("");
        setLoading(true);
        setQuery(params);
    }

    function resetFilters() {
        setFilters({ ...emptyFilters });
        setFilterError("");
        setSuccess("");
        setError("");
        setLoading(true);
        setQuery({});
    }

    function openBooking(event) {
        if (
            event.availableSeats < 1 ||
            new Date(event.dateTime).getTime() <= Date.now()
        ) {
            return;
        }

        setSuccess("");
        setSelectedEvent(event);
    }

    function handleBooked(booking) {
        setEvents(previous =>
            previous.map(event =>
                event.id === booking.event.id
                    ? booking.event
                    : event
            )
        );

        setSelectedEvent(null);
        setSuccess("Booking confirmed successfully");
    }

    return (
        <main className="mx-auto max-w-7xl px-5 py-8 lg:px-8">

            {/* Hero */}
            <section className="relative overflow-hidden
                rounded-3xl bg-linear-to-r from-[#241450]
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

                    <h1 className="mt-5 text-4xl font-bold
                        leading-tight md:text-5xl">

                        Discover events.
                        <span className="block text-violet-200">
                            Create memories.
                        </span>
                    </h1>

                    <p className="mt-4 max-w-xl text-violet-100">
                        Welcome, {user.name}! Explore concerts,
                        conferences, sports and more.
                    </p>
                </div>
            </section>

            {/* Search and filters */}
            <section className="relative -mt-1 rounded-2xl
                border border-slate-200 bg-white p-5
                shadow-sm md:p-6">

                <div className="mb-5 flex items-center gap-2">
                    <SlidersHorizontal size={20}
                        className="text-violet-600" />

                    <h2 className="font-bold">
                        Find your event
                    </h2>
                </div>

                {filterError && (
                    <p role="alert" className="mb-4 rounded-xl
                        bg-red-50 p-3 text-sm text-red-700">

                        {filterError}
                    </p>
                )}

                <form onSubmit={handleSearch}
                    className="space-y-4">

                    <div className="grid gap-4 md:grid-cols-3">

                        <div>
                            <label htmlFor="name"
                                className="mb-1.5 block text-sm
                                    font-medium text-slate-600">
                                Event name
                            </label>

                            <input
                                id="name"
                                name="name"
                                value={filters.name}
                                onChange={handleFilterChange}
                                placeholder="Search events..."
                                className={inputClass}
                            />
                        </div>

                        <div>
                            <label htmlFor="venue"
                                className="mb-1.5 block text-sm
                                    font-medium text-slate-600">
                                Venue
                            </label>

                            <input
                                id="venue"
                                name="venue"
                                value={filters.venue}
                                onChange={handleFilterChange}
                                placeholder="City or venue"
                                className={inputClass}
                            />
                        </div>

                        <div>
                            <label htmlFor="category"
                                className="mb-1.5 block text-sm
                                    font-medium text-slate-600">
                                Category
                            </label>

                            <select
                                id="category"
                                name="category"
                                value={filters.category}
                                onChange={handleFilterChange}
                                className={inputClass}>

                                <option value="">
                                    All categories
                                </option>
                                <option value="Concert">
                                    Concert
                                </option>
                                <option value="Conference">
                                    Conference
                                </option>
                                <option value="Sports">
                                    Sports
                                </option>
                                <option value="Theatre">
                                    Theatre
                                </option>
                                <option value="Other">
                                    Other
                                </option>
                            </select>
                        </div>
                    </div>

                    <div className="grid grid-cols-2
                        gap-4 lg:grid-cols-4">

                        {[
                            ["minPrice", "Minimum price"],
                            ["maxPrice", "Maximum price"]
                        ].map(([name, label]) => (
                            <div key={name}>
                                <label htmlFor={name}
                                    className="mb-1.5 block
                                        text-sm font-medium
                                        text-slate-600">

                                    {label} (₹)
                                </label>

                                <input
                                    id={name}
                                    name={name}
                                    type="number"
                                    min="0"
                                    step="0.01"
                                    value={filters[name]}
                                    onChange={handleFilterChange}
                                    placeholder="Any"
                                    className={inputClass}
                                />
                            </div>
                        ))}

                        {[
                            ["startDate", "Start date"],
                            ["endDate", "End date"]
                        ].map(([name, label]) => (
                            <div key={name}>
                                <label htmlFor={name}
                                    className="mb-1.5 block
                                        text-sm font-medium
                                        text-slate-600">

                                    {label}
                                </label>

                                <input
                                    id={name}
                                    name={name}
                                    type="date"
                                    value={filters[name]}
                                    onChange={handleFilterChange}
                                    className={inputClass}
                                />
                            </div>
                        ))}
                    </div>

                    <div className="flex flex-wrap gap-3">

                        <button
                            type="submit"
                            className="flex items-center
                                justify-center gap-2 rounded-xl
                                bg-violet-600 px-6 py-3
                                text-sm font-semibold text-white
                                hover:bg-violet-700">

                            <Search size={18} />
                            Search events
                        </button>

                        <button
                            type="button"
                            onClick={resetFilters}
                            className="flex items-center gap-2
                                rounded-xl border
                                border-slate-200 px-5 py-3
                                text-sm font-medium
                                text-slate-600
                                hover:bg-slate-50">

                            <RotateCcw size={17} />
                            Reset
                        </button>
                    </div>

                </form>
            </section>

            {/* Success message */}
            {success && (
                <div role="status" className="mt-6 flex
                    items-center gap-3 rounded-xl border
                    border-emerald-200 bg-emerald-50
                    p-4 text-emerald-700">

                    <CheckCircle2 size={22} />
                    {success}
                </div>
            )}

            {/* Events */}
            <div className="mb-6 mt-10 flex items-center
                justify-between gap-3">

                <div>
                    <h2 className="text-2xl font-bold">
                        Upcoming events
                    </h2>

                    <p className="mt-1 text-sm text-slate-500">
                        Find your next experience.
                    </p>
                </div>

                <span className="rounded-full bg-violet-100
                    px-4 py-2 text-sm font-medium
                    text-violet-700">

                    {loading ? "Loading..." : `${events.length} events`}
                </span>
            </div>

            {loading && (
                <div className="flex justify-center py-20">
                    <LoaderCircle size={35}
                        className="animate-spin text-violet-600" />
                </div>
            )}

            {error && !loading && (
                <div role="alert" className="rounded-xl
                    border border-red-200 bg-red-50
                    p-4 text-red-700">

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
                        No events found
                    </h3>

                    <p className="mt-2 text-sm text-slate-500">
                        Try changing your search filters.
                    </p>

                    <button
                        type="button"
                        onClick={resetFilters}
                        className="mt-5 font-semibold
                            text-violet-600">

                        Clear filters
                    </button>
                </div>
            )}

            {!loading && !error && (
                <div className="grid gap-6
                    sm:grid-cols-2 lg:grid-cols-3">

                    {events.map(event => (
                        <EventCard
                            key={event.id}
                            event={event}
                            now={now}
                            onBook={openBooking}
                        />
                    ))}
                </div>
            )}

            {selectedEvent && (
                <BookingModal
                    event={selectedEvent}
                    token={token}
                    onClose={() => setSelectedEvent(null)}
                    onBooked={handleBooked}
                />
            )}

        </main>
    );
}
