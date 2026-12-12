
import { useEffect, useRef, useState } from "react";

import {
    X,
    Ticket,
    Minus,
    Plus,
    LoaderCircle
} from "lucide-react";

import api, { authHeaders } from "../services/api";
import getError from "../utils/getError";
import { formatPrice, formatDate } from "../utils/format";

export default function BookingModal({
    event,
    token,
    onClose,
    onBooked
}) {
    const [tickets, setTickets] = useState("1");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const quantityRef = useRef(null);

    const quantity = Number(tickets);

    const validQuantity =
        Number.isInteger(quantity) &&
        quantity >= 1 &&
        quantity <= event.availableSeats;

    const total = validQuantity
        ? event.ticketPrice * quantity
        : 0;

    useEffect(() => {
        quantityRef.current?.focus();
    }, []);

    useEffect(() => {
        function handleEscape(e) {
            if (e.key === "Escape" && !loading) {
                onClose();
            }
        }

        document.addEventListener("keydown", handleEscape);

        return () => {
            document.removeEventListener(
                "keydown",
                handleEscape
            );
        };
    }, [loading, onClose]);

    function changeQuantity(amount) {
        const current = Number(tickets) || 1;

        const next = Math.max(
            1,
            Math.min(
                event.availableSeats,
                current + amount
            )
        );

        setTickets(String(next));
    }

    async function handleBooking(e) {
        e.preventDefault();

        setError("");

        if (!validQuantity) {
            setError("Please enter a valid ticket quantity.");
            return;
        }

        if (new Date(event.dateTime).getTime() <= Date.now()) {
            setError("This event has already started.");
            return;
        }

        setLoading(true);

        try {
            const response = await api.post(
                `/events/${event.id}/book`,
                { tickets: quantity },
                authHeaders(token)
            );

            onBooked(response.data.booking);

        } catch (err) {
            setError(getError(err));

        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="fixed inset-0 z-50 flex
            items-center justify-center bg-slate-950/60
            p-4 backdrop-blur-sm">

            <section
                role="dialog"
                aria-modal="true"
                aria-labelledby="booking-title"
                className="max-h-[90vh] w-full max-w-md
                    overflow-y-auto rounded-3xl
                    bg-white p-6 shadow-2xl">

                <div className="flex items-center justify-between">

                    <h2 id="booking-title"
                        className="text-2xl font-bold">

                        Book your tickets
                    </h2>

                    <button
                        type="button"
                        disabled={loading}
                        aria-label="Close booking"
                        onClick={onClose}
                        className="rounded-full p-2
                            text-slate-500 hover:bg-slate-100">

                        <X size={23} />
                    </button>
                </div>

                <div className="my-5 rounded-2xl
                    bg-violet-50 p-4">

                    <div className="flex items-center
                        gap-2 font-semibold text-violet-800">

                        <Ticket size={20} />
                        {event.name}
                    </div>

                    <p className="mt-2 text-sm text-slate-600">
                        {event.venue}
                    </p>

                    <p className="mt-1 text-sm text-slate-600">
                        {formatDate(event.dateTime)}
                    </p>

                    <p className="mt-3 text-xs font-medium
                        text-violet-700">

                        {event.availableSeats} seats available
                    </p>
                </div>

                {error && (
                    <div role="alert" className="mb-4
                        rounded-xl border border-red-200
                        bg-red-50 p-3 text-sm text-red-700">

                        {error}
                    </div>
                )}

                <form onSubmit={handleBooking}
                    className="space-y-5">

                    <div className="flex items-center
                        justify-between text-sm">

                        <span className="text-slate-500">
                            Price per ticket
                        </span>

                        <span className="font-semibold">
                            {formatPrice(event.ticketPrice)}
                        </span>
                    </div>

                    <div>
                        <label
                            htmlFor="tickets"
                            className="mb-2 block text-sm
                                font-semibold">

                            Number of tickets
                        </label>

                        <div className="flex items-center gap-3">

                            <button
                                type="button"
                                aria-label="Decrease tickets"
                                disabled={loading || quantity <= 1}
                                onClick={() => changeQuantity(-1)}
                                className="rounded-xl border
                                    border-slate-200 p-3
                                    hover:bg-slate-100
                                    disabled:opacity-40">

                                <Minus size={20} />
                            </button>

                            <input
                                ref={quantityRef}
                                id="tickets"
                                type="number"
                                min="1"
                                max={event.availableSeats}
                                step="1"
                                value={tickets}
                                disabled={loading}
                                onChange={e =>
                                    setTickets(e.target.value)
                                }
                                className="min-w-0 flex-1
                                    rounded-xl border
                                    border-slate-200 p-3
                                    text-center font-bold"
                                required
                            />

                            <button
                                type="button"
                                aria-label="Increase tickets"
                                disabled={
                                    loading ||
                                    quantity >= event.availableSeats
                                }
                                onClick={() => changeQuantity(1)}
                                className="rounded-xl border
                                    border-slate-200 p-3
                                    hover:bg-slate-100
                                    disabled:opacity-40">

                                <Plus size={20} />
                            </button>

                        </div>
                    </div>

                    <div className="flex items-center
                        justify-between border-t
                        border-slate-200 pt-5">

                        <span className="font-medium">
                            Total amount
                        </span>

                        <span className="text-2xl font-bold
                            text-violet-700">

                            {formatPrice(total)}
                        </span>
                    </div>

                    <button
                        type="submit"
                        disabled={loading || !validQuantity}
                        className="flex w-full items-center
                            justify-center gap-2 rounded-xl
                            bg-violet-600 py-3.5 font-semibold
                            text-white hover:bg-violet-700
                            disabled:opacity-50">

                        {loading ? (
                            <>
                                <LoaderCircle size={20}
                                    className="animate-spin" />
                                Confirming...
                            </>
                        ) : "Confirm booking"}
                    </button>

                    <p className="text-center text-xs text-slate-500">
                        No online payment is required for this demo.
                    </p>

                </form>
            </section>
        </div>
    );
}
