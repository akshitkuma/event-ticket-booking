
import { useEffect, useState } from "react";

import {
    Ticket,
    CalendarDays,
    MapPin,
    CheckCircle2,
    XCircle,
    LoaderCircle
} from "lucide-react";

import api, { authHeaders } from "../services/api";
import getError from "../utils/getError";
import { formatPrice, formatDate } from "../utils/format";

export default function MyBookingsPage({ token }) {
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [pendingId, setPendingId] = useState(null);
    const [now, setNow] = useState(Date.now);

    useEffect(() => {
        const timer = setInterval(() => {
            setNow(Date.now());
        }, 1000);

        return () => clearInterval(timer);
    }, []);

    useEffect(() => {
        let active = true;

        async function fetchBookings() {
            try {
                const response = await api.get(
                    "/bookings/me",
                    authHeaders(token)
                );

                if (active) {
                    setBookings(response.data.bookings);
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

        fetchBookings();

        return () => {
            active = false;
        };

    }, [token]);

    async function cancelBooking(booking) {
        if (
            pendingId !== null ||
            booking.status !== "CONFIRMED" ||
            new Date(booking.event.dateTime).getTime() <= Date.now()
        ) {
            return;
        }

        const confirmed = window.confirm(
            "Are you sure you want to cancel this booking?"
        );

        if (!confirmed) {
            return;
        }

        setPendingId(booking.id);
        setError("");
        setSuccess("");

        try {
            const response = await api.post(
                `/bookings/${booking.id}/cancel`,
                {},
                authHeaders(token)
            );

            setBookings(previous =>
                previous.map(item =>
                    item.id === booking.id
                        ? response.data.booking
                        : item
                )
            );

            setSuccess("Booking cancelled successfully");

        } catch (err) {
            setError(getError(err));

        } finally {
            setPendingId(null);
        }
    }

    const confirmedCount = bookings.filter(
        booking => booking.status === "CONFIRMED"
    ).length;

    const cancelledCount = bookings.filter(
        booking => booking.status === "CANCELLED"
    ).length;

    return (
        <main className="mx-auto max-w-6xl px-5 py-10">

            <h1 className="text-3xl font-bold
                tracking-tight text-slate-900 md:text-4xl">

                My Bookings
            </h1>

            <p className="mt-2 text-slate-500">
                Manage all your event reservations.
            </p>

            {/* Summary cards */}
            <div className="my-8 grid gap-4 sm:grid-cols-3">

                <div className="rounded-2xl border
                    border-slate-200 bg-white p-5 shadow-sm">

                    <Ticket size={23}
                        className="mb-3 text-violet-600" />

                    <p className="text-sm text-slate-500">
                        Total bookings
                    </p>

                    <p className="mt-1 text-3xl font-bold">
                        {bookings.length}
                    </p>
                </div>

                <div className="rounded-2xl border
                    border-slate-200 bg-white p-5 shadow-sm">

                    <CheckCircle2 size={23}
                        className="mb-3 text-emerald-600" />

                    <p className="text-sm text-slate-500">
                        Confirmed
                    </p>

                    <p className="mt-1 text-3xl font-bold
                        text-emerald-600">

                        {confirmedCount}
                    </p>
                </div>

                <div className="rounded-2xl border
                    border-slate-200 bg-white p-5 shadow-sm">

                    <XCircle size={23}
                        className="mb-3 text-slate-500" />

                    <p className="text-sm text-slate-500">
                        Cancelled
                    </p>

                    <p className="mt-1 text-3xl font-bold
                        text-slate-600">

                        {cancelledCount}
                    </p>
                </div>

            </div>

            {success && (
                <div role="status" className="mb-5 flex
                    items-center gap-2 rounded-xl
                    bg-emerald-50 p-4 text-emerald-700">

                    <CheckCircle2 size={20} />
                    {success}
                </div>
            )}

            {error && (
                <div role="alert" className="mb-5 rounded-xl
                    bg-red-50 p-4 text-red-700">

                    {error}
                </div>
            )}

            {loading && (
                <div className="flex justify-center py-16">
                    <LoaderCircle size={35}
                        className="animate-spin text-violet-600" />
                </div>
            )}

            {!loading && !error && bookings.length === 0 && (
                <div className="rounded-2xl border
                    border-dashed border-slate-300
                    bg-white py-16 text-center">

                    <Ticket size={45}
                        className="mx-auto text-slate-400" />

                    <h2 className="mt-4 text-lg font-semibold">
                        No bookings yet
                    </h2>

                    <p className="mt-2 text-sm text-slate-500">
                        Your booked tickets will appear here.
                    </p>
                </div>
            )}

            <div className="space-y-5">

                {bookings.map(booking => {
                    const cancelled =
                        booking.status === "CANCELLED";

                    const started =
                        new Date(
                            booking.event.dateTime
                        ).getTime() <= now;

                    return (
                        <article
                            key={booking.id}
                            className="rounded-2xl border
                                border-slate-200 bg-white
                                p-5 shadow-sm md:p-6">

                            <div className="flex flex-wrap
                                items-start justify-between
                                gap-4">

                                <div className="flex items-center
                                    gap-4">

                                    <div className="rounded-2xl
                                        bg-violet-100 p-4
                                        text-violet-600">

                                        <Ticket size={28} />
                                    </div>

                                    <div>
                                        <p className="text-xs
                                            text-slate-500">

                                            Booking #{booking.id}
                                        </p>

                                        <h2 className="mt-1
                                            text-xl font-bold">

                                            {booking.event.name}
                                        </h2>
                                    </div>
                                </div>

                                <span className={`rounded-full
                                    px-3 py-1.5 text-xs font-semibold
                                    ${cancelled
                                        ? "bg-slate-100 text-slate-600"
                                        : "bg-emerald-100 text-emerald-700"
                                    }`}>

                                    {booking.status}
                                </span>
                            </div>

                            {booking.eventDeleted && (
                                <p className="mt-4 rounded-lg
                                    bg-orange-50 p-3 text-sm
                                    text-orange-700">

                                    This event has been removed
                                    from the events listing.
                                </p>
                            )}

                            <div className="my-5 grid gap-4
                                text-sm text-slate-600
                                sm:grid-cols-2">

                                <div className="flex items-center gap-2">
                                    <CalendarDays size={18}
                                        className="text-violet-500" />

                                    {formatDate(
                                        booking.event.dateTime
                                    )}
                                </div>

                                <div className="flex items-center gap-2">
                                    <MapPin size={18}
                                        className="text-violet-500" />

                                    {booking.event.venue}
                                </div>

                                <div className="flex items-center gap-2">
                                    <Ticket size={18}
                                        className="text-violet-500" />

                                    {booking.tickets} tickets
                                </div>

                                <p>
                                    Booked on:{" "}
                                    {formatDate(booking.bookedAt)}
                                </p>

                            </div>

                            <div className="flex flex-wrap
                                items-center justify-between
                                gap-4 border-t
                                border-slate-100 pt-5">

                                <div>
                                    <p className="text-xs text-slate-500">
                                        Booking amount
                                    </p>

                                    <p className="text-2xl font-bold">
                                        {formatPrice(booking.totalPrice)}
                                    </p>
                                </div>

                                <button
                                    type="button"
                                    disabled={
                                        cancelled ||
                                        started ||
                                        pendingId !== null
                                    }
                                    onClick={() =>
                                        cancelBooking(booking)
                                    }
                                    className="rounded-xl border
                                        border-red-200 px-4 py-2.5
                                        text-sm font-semibold
                                        text-red-600
                                        hover:bg-red-50
                                        disabled:border-slate-200
                                        disabled:bg-slate-100
                                        disabled:text-slate-400">

                                    {pendingId === booking.id
                                        ? "Cancelling..."
                                        : cancelled
                                            ? "Cancelled"
                                            : started
                                                ? "Event started"
                                                : "Cancel booking"}
                                </button>

                            </div>
                        </article>
                    );
                })}

            </div>
        </main>
    );
}
