
import { useEffect, useState } from "react";

import {
    CalendarDays,
    Ticket,
    Layers,
    Plus,
    Pencil,
    Trash2,
    PlusCircle,
    RefreshCw,
    ShieldCheck,
    LoaderCircle,
    CheckCircle2,
    CalendarX
} from "lucide-react";

import api, { authHeaders } from "../services/api";
import getError from "../utils/getError";
import { formatPrice, formatDate } from "../utils/format";

import EventForm from "../components/EventForm";
import AddSeatsForm from "../components/AddSeatsForm";

function StatCard({ label, value, icon: Icon, color }) {
    return (
        <div className="rounded-2xl border
            border-slate-200 bg-white p-5 shadow-sm">

            <div className={`mb-4 inline-flex rounded-xl
                p-3 ${color}`}>

                <Icon size={24} />
            </div>

            <p className="text-sm text-slate-500">
                {label}
            </p>

            <p className="mt-1 text-3xl font-bold
                text-slate-900">

                {value}
            </p>
        </div>
    );
}

function sortEvents(events) {
    return [...events].sort((a, b) =>
        new Date(a.dateTime) - new Date(b.dateTime) ||
        a.id - b.id
    );
}

export default function AdminPage({ token }) {
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [busy, setBusy] = useState(false);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [dialog, setDialog] = useState(null);

    const [revision, setRevision] = useState(0);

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

    }, [token, revision]);

    function refreshEvents() {
        setLoading(true);
        setError("");
        setSuccess("");
        setRevision(previous => previous + 1);
    }

    function openDialog(type, event = null) {
        setError("");
        setSuccess("");
        setDialog({ type, event });
    }

    function closeDialog() {
        if (!busy) {
            setDialog(null);
            setError("");
        }
    }

    function updateEventList(updatedEvent) {
        setEvents(previous => {
            const remaining = previous.filter(
                event => event.id !== updatedEvent.id
            );

            if (
                new Date(updatedEvent.dateTime).getTime() >
                Date.now()
            ) {
                remaining.push(updatedEvent);
            }

            return sortEvents(remaining);
        });
    }

    async function runMutation(work, message) {
        if (busy) {
            return;
        }

        setBusy(true);
        setError("");
        setSuccess("");

        try {
            await work();

            setDialog(null);
            setSuccess(message);

        } catch (err) {
            setError(getError(err));

        } finally {
            setBusy(false);
        }
    }

    function saveEvent(payload) {
        const editing = dialog.type === "edit";

        return runMutation(async () => {
            const response = editing
                ? await api.put(
                    `/events/${dialog.event.id}`,
                    payload,
                    authHeaders(token)
                )
                : await api.post(
                    "/events",
                    payload,
                    authHeaders(token)
                );

            updateEventList(response.data.event);

        }, editing
            ? "Event updated successfully"
            : "Event created successfully"
        );
    }

    function addSeats(seats) {
        return runMutation(async () => {
            const response = await api.post(
                `/events/${dialog.event.id}/add-seats`,
                { seats },
                authHeaders(token)
            );

            updateEventList(response.data.event);

        }, "Seats added successfully");
    }

    function deleteEvent(event) {
        if (busy) {
            return;
        }

        const confirmed = window.confirm(
            `Delete "${event.name}"? ` +
            "Existing booking history will be retained."
        );

        if (!confirmed) {
            return;
        }

        return runMutation(async () => {
            await api.delete(
                `/events/${event.id}`,
                authHeaders(token)
            );

            setEvents(previous =>
                previous.filter(
                    item => item.id !== event.id
                )
            );

        }, "Event deleted successfully");
    }

    const totalSeats = events.reduce(
        (total, event) =>
            total + event.availableSeats,
        0
    );

    const categoryCount = new Set(
        events.map(event =>
            event.category.toLowerCase()
        )
    ).size;

    const controlsDisabled =
        busy || loading || Boolean(dialog);

    return (
        <main className="mx-auto max-w-7xl
            px-5 py-8 lg:px-8">

            {/* Admin hero */}
            <section className="relative overflow-hidden
                rounded-3xl bg-linear-to-r from-[#241450]
                to-violet-700 p-8 text-white md:p-10">

                <div className="absolute -right-16 -top-24
                    h-72 w-72 rounded-full bg-white/10">
                </div>

                <div className="relative">

                    <span className="inline-flex items-center
                        gap-2 rounded-full bg-white/15
                        px-4 py-2 text-xs font-semibold">

                        <ShieldCheck size={17} />
                        ADMINISTRATION
                    </span>

                    <h1 className="mt-5 text-3xl
                        font-bold md:text-4xl">

                        Admin Dashboard
                    </h1>

                    <p className="mt-3 max-w-xl
                        text-violet-100">

                        Manage upcoming events, update event
                        information and control ticket availability.
                    </p>
                </div>
            </section>

            {/* Summary statistics */}
            <div className="my-8 grid gap-4 sm:grid-cols-3">

                <StatCard
                    label="Upcoming events"
                    value={loading ? "—" : events.length}
                    icon={CalendarDays}
                    color="bg-violet-100 text-violet-600"
                />

                <StatCard
                    label="Available seats"
                    value={loading
                        ? "—"
                        : totalSeats.toLocaleString("en-IN")}
                    icon={Ticket}
                    color="bg-emerald-100 text-emerald-600"
                />

                <StatCard
                    label="Categories"
                    value={loading ? "—" : categoryCount}
                    icon={Layers}
                    color="bg-blue-100 text-blue-600"
                />

            </div>

            {success && (
                <div role="status" className="mb-6 flex
                    items-center gap-3 rounded-xl
                    border border-emerald-200
                    bg-emerald-50 p-4 text-emerald-700">

                    <CheckCircle2 size={22} />
                    {success}
                </div>
            )}

            {error && !dialog && (
                <div role="alert" className="mb-6 rounded-xl
                    border border-red-200 bg-red-50
                    p-4 text-red-700">

                    {error}
                </div>
            )}

            {/* Management table */}
            <section className="overflow-hidden rounded-2xl
                border border-slate-200 bg-white shadow-sm">

                <div className="flex flex-wrap
                    items-center justify-between gap-4
                    border-b border-slate-200 p-5">

                    <div>
                        <h2 className="text-xl font-bold">
                            Manage events
                        </h2>

                        <p className="mt-1 text-sm
                            text-slate-500">

                            Create and manage upcoming events.
                        </p>
                    </div>

                    <div className="flex items-center gap-3">

                        <button
                            type="button"
                            onClick={refreshEvents}
                            disabled={controlsDisabled}
                            aria-label="Refresh events"
                            className="rounded-xl border
                                border-slate-200 p-3
                                text-slate-600 hover:bg-slate-100
                                disabled:opacity-50">

                            <RefreshCw size={19} />
                        </button>

                        {!loading && (
                            <button
                                type="button"
                                disabled={controlsDisabled}
                                onClick={() =>
                                    openDialog("create")
                                }
                                className="flex items-center gap-2
                                    rounded-xl bg-violet-600
                                    px-4 py-3 text-sm font-semibold
                                    text-white hover:bg-violet-700
                                    disabled:opacity-50">

                                <Plus size={19} />
                                Add event
                            </button>
                        )}

                    </div>
                </div>

                {loading && (
                    <div className="flex justify-center py-20">
                        <LoaderCircle size={35}
                            className="animate-spin
                                text-violet-600" />
                    </div>
                )}

                {!loading && !error && events.length === 0 && (
                    <div className="py-16 text-center">

                        <CalendarX size={45}
                            className="mx-auto text-slate-400" />

                        <h3 className="mt-4 font-semibold">
                            No upcoming events
                        </h3>

                        <p className="mt-2 text-sm
                            text-slate-500">

                            Create your first event to get started.
                        </p>
                    </div>
                )}

                {!loading && events.length > 0 && (
                    <div className="overflow-x-auto">

                        <table className="w-full min-w-[850px]
                            text-left text-sm">

                            <thead className="bg-slate-50
                                text-xs uppercase tracking-wide
                                text-slate-500">

                                <tr>
                                    <th scope="col" className="px-5 py-4">
                                        Event
                                    </th>
                                    <th scope="col" className="px-5 py-4">
                                        Category
                                    </th>
                                    <th scope="col" className="px-5 py-4">
                                        Date
                                    </th>
                                    <th scope="col" className="px-5 py-4">
                                        Price
                                    </th>
                                    <th scope="col" className="px-5 py-4">
                                        Seats
                                    </th>
                                    <th scope="col" className="px-5 py-4">
                                        Actions
                                    </th>
                                </tr>
                            </thead>

                            <tbody className="divide-y
                                divide-slate-100">

                                {events.map(event => (
                                    <tr key={event.id}
                                        className="hover:bg-slate-50/70">

                                        <td className="px-5 py-5">

                                            <p className="text-xs
                                                font-medium
                                                text-violet-600">

                                                {event.eventCode}
                                            </p>

                                            <p className="mt-1
                                                font-semibold
                                                text-slate-900">

                                                {event.name}
                                            </p>

                                            <p className="mt-1
                                                text-xs text-slate-500">

                                                {event.venue}
                                            </p>
                                        </td>

                                        <td className="px-5 py-5">

                                            <span className="rounded-full
                                                bg-violet-100
                                                px-3 py-1 text-xs
                                                font-medium
                                                text-violet-700">

                                                {event.category}
                                            </span>
                                        </td>

                                        <td className="px-5 py-5
                                            text-slate-600">

                                            {formatDate(event.dateTime)}
                                        </td>

                                        <td className="px-5 py-5
                                            font-semibold">

                                            {formatPrice(event.ticketPrice)}
                                        </td>

                                        <td className="px-5 py-5">

                                            <span className={`rounded-lg
                                                px-3 py-1 font-semibold
                                                ${event.availableSeats > 0
                                                    ? "bg-emerald-50 text-emerald-700"
                                                    : "bg-red-50 text-red-700"
                                                }`}>

                                                {event.availableSeats}
                                            </span>
                                        </td>

                                        <td className="px-5 py-5">

                                            <div className="flex
                                                items-center gap-2">

                                                <button
                                                    type="button"
                                                    disabled={controlsDisabled}
                                                    onClick={() =>
                                                        openDialog("edit", event)
                                                    }
                                                    aria-label={`Edit ${event.name}`}
                                                    title="Edit event"
                                                    className="rounded-lg
                                                        bg-violet-50 p-2.5
                                                        text-violet-600
                                                        hover:bg-violet-100
                                                        disabled:opacity-40">

                                                    <Pencil size={18} />
                                                </button>

                                                <button
                                                    type="button"
                                                    disabled={controlsDisabled}
                                                    onClick={() =>
                                                        openDialog("seats", event)
                                                    }
                                                    aria-label={`Add seats to ${event.name}`}
                                                    title="Add seats"
                                                    className="rounded-lg
                                                        bg-emerald-50 p-2.5
                                                        text-emerald-600
                                                        hover:bg-emerald-100
                                                        disabled:opacity-40">

                                                    <PlusCircle size={18} />
                                                </button>

                                                <button
                                                    type="button"
                                                    disabled={controlsDisabled}
                                                    onClick={() =>
                                                        deleteEvent(event)
                                                    }
                                                    aria-label={`Delete ${event.name}`}
                                                    title="Delete event"
                                                    className="rounded-lg
                                                        bg-red-50 p-2.5
                                                        text-red-600
                                                        hover:bg-red-100
                                                        disabled:opacity-40">

                                                    <Trash2 size={18} />
                                                </button>

                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>

                    </div>
                )}

            </section>

            {dialog && (
                dialog.type === "seats" ? (
                    <AddSeatsForm
                        event={dialog.event}
                        busy={busy}
                        error={error}
                        onClose={closeDialog}
                        onSave={addSeats}
                    />
                ) : (
                    <EventForm
                        event={dialog.event}
                        busy={busy}
                        error={error}
                        onClose={closeDialog}
                        onSave={saveEvent}
                    />
                )
            )}

        </main>
    );
}
