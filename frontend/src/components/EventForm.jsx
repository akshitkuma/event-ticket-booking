
import { useState } from "react";
import { LoaderCircle, Save } from "lucide-react";

import AdminDialog from "./AdminDialog";

const categories = [
    "Concert",
    "Conference",
    "Sports",
    "Theatre",
    "Other"
];

const inputClass =
    "w-full rounded-xl border border-slate-200 " +
    "bg-white px-3 py-3 text-sm outline-none " +
    "focus:border-violet-500 focus:ring-2 " +
    "focus:ring-violet-100";

function localDateTime(value) {
    if (!value) {
        return "";
    }

    const date = new Date(value);

    const pad = number =>
        String(number).padStart(2, "0");

    return `${date.getFullYear()}-` +
        `${pad(date.getMonth() + 1)}-` +
        `${pad(date.getDate())}T` +
        `${pad(date.getHours())}:` +
        `${pad(date.getMinutes())}`;
}

export default function EventForm({
    event,
    busy,
    error,
    onClose,
    onSave
}) {
    const isEditing = Boolean(event);

    const [localError, setLocalError] = useState("");

    const [form, setForm] = useState({
        eventCode: event?.eventCode || "",
        name: event?.name || "",
        venue: event?.venue || "",
        category: event?.category || "",
        dateTime: localDateTime(event?.dateTime),
        ticketPrice: String(event?.ticketPrice ?? ""),
        availableSeats: String(event?.availableSeats ?? "")
    });

    const categoryOptions = [
        ...new Set([
            ...categories,
            ...(event?.category ? [event.category] : [])
        ])
    ];

    function handleChange(e) {
        setLocalError("");

        setForm(previous => ({
            ...previous,
            [e.target.name]: e.target.value
        }));
    }

    function handleSubmit(e) {
        e.preventDefault();

        if (busy) {
            return;
        }

        setLocalError("");

        const selectedDate = new Date(form.dateTime);

        if (
            !Number.isFinite(selectedDate.getTime()) ||
            selectedDate.getTime() <= Date.now()
        ) {
            setLocalError(
                "Please select a future event date and time."
            );
            return;
        }

        if (
            !form.eventCode.trim() ||
            !form.name.trim() ||
            !form.venue.trim() ||
            !form.category.trim()
        ) {
            setLocalError(
                "Please complete all required fields."
            );
            return;
        }

        const price = Number(form.ticketPrice);

        if (
            form.ticketPrice === "" ||
            !Number.isFinite(price) ||
            price < 0 ||
            price > 21474836.47 ||
            Math.abs(price * 100 - Math.round(price * 100)) > 0.000001
        ) {
            setLocalError("Please enter a valid ticket price.");
            return;
        }

        const payload = {
            eventCode: form.eventCode.trim(),
            name: form.name.trim(),
            venue: form.venue.trim(),
            category: form.category,
            dateTime:
                isEditing &&
                form.dateTime === localDateTime(event.dateTime)
                    ? event.dateTime
                    : selectedDate.toISOString(),
            ticketPrice: price
        };

        // Initial seats are required only when creating an event.
        // Existing seats are managed through the Add Seats API.
        if (!isEditing) {
            const seats = Number(form.availableSeats);

            if (
                form.availableSeats === "" ||
                !Number.isInteger(seats) ||
                seats < 0 ||
                seats > 2147483647
            ) {
                setLocalError(
                    "Available seats must be a non-negative whole number."
                );
                return;
            }

            payload.availableSeats = seats;
        }

        onSave(payload);
    }

    return (
        <AdminDialog
            title={isEditing ? "Edit event" : "Create event"}
            subtitle={isEditing
                ? "Update the event information."
                : "Add a new experience to Eventify."}
            error={localError || error}
            busy={busy}
            onClose={onClose}
        >

            <form onSubmit={handleSubmit}
                className="space-y-5">

                <fieldset disabled={busy}
                    className="min-w-0 space-y-5">

                    <div className="grid gap-4 sm:grid-cols-2">

                        {[
                            ["eventCode", "Event code", "EVT-001"],
                            ["name", "Event name", "Music Festival"],
                            ["venue", "Venue", "City Arena"]
                        ].map(([name, label, placeholder]) => (
                            <div key={name}>
                                <label
                                    htmlFor={`admin-${name}`}
                                    className="mb-2 block text-sm
                                        font-medium text-slate-600">

                                    {label}
                                </label>

                                <input
                                    id={`admin-${name}`}
                                    name={name}
                                    value={form[name]}
                                    onChange={handleChange}
                                    placeholder={placeholder}
                                    className={inputClass}
                                    required
                                />
                            </div>
                        ))}

                        <div>
                            <label
                                htmlFor="admin-category"
                                className="mb-2 block text-sm
                                    font-medium text-slate-600">

                                Category
                            </label>

                            <select
                                id="admin-category"
                                name="category"
                                value={form.category}
                                onChange={handleChange}
                                className={inputClass}
                                required>

                                <option value="">
                                    Select category
                                </option>

                                {categoryOptions.map(category => (
                                    <option
                                        key={category}
                                        value={category}>
                                        {category}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div>
                        <label
                            htmlFor="admin-date"
                            className="mb-2 block text-sm
                                font-medium text-slate-600">

                            Event date and time
                        </label>

                        <input
                            id="admin-date"
                            name="dateTime"
                            type="datetime-local"
                            value={form.dateTime}
                            onChange={handleChange}
                            className={inputClass}
                            required
                        />
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">

                        <div>
                            <label
                                htmlFor="admin-price"
                                className="mb-2 block text-sm
                                    font-medium text-slate-600">

                                Ticket price
                            </label>

                            <input
                                id="admin-price"
                                name="ticketPrice"
                                type="number"
                                min="0"
                                max="21474836.47"
                                step="0.01"
                                value={form.ticketPrice}
                                onChange={handleChange}
                                placeholder="Price in INR"
                                className={inputClass}
                                required
                            />
                        </div>

                        {!isEditing && (
                            <div>
                                <label
                                    htmlFor="admin-seats"
                                    className="mb-2 block text-sm
                                        font-medium text-slate-600">

                                    Available seats
                                </label>

                                <input
                                    id="admin-seats"
                                    name="availableSeats"
                                    type="number"
                                    min="0"
                                    max="2147483647"
                                    step="1"
                                    value={form.availableSeats}
                                    onChange={handleChange}
                                    placeholder="100"
                                    className={inputClass}
                                    required
                                />
                            </div>
                        )}

                        {isEditing && (
                            <div className="rounded-xl
                                bg-slate-100 p-3">

                                <p className="text-xs text-slate-500">
                                    Available seats
                                </p>

                                <p className="mt-1 font-bold">
                                    {event.availableSeats}
                                </p>

                                <p className="mt-1 text-xs
                                    text-slate-500">

                                    Use Add Seats to increase capacity.
                                </p>
                            </div>
                        )}

                    </div>

                </fieldset>

                <div className="flex justify-end gap-3
                    border-t border-slate-100 pt-5">

                    <button
                        type="button"
                        onClick={onClose}
                        disabled={busy}
                        className="rounded-xl border
                            border-slate-200 px-5 py-3
                            text-sm font-medium text-slate-600
                            hover:bg-slate-50
                            disabled:opacity-50">

                        Cancel
                    </button>

                    <button
                        type="submit"
                        disabled={busy}
                        className="flex items-center gap-2
                            rounded-xl bg-violet-600
                            px-5 py-3 text-sm font-semibold
                            text-white hover:bg-violet-700
                            disabled:opacity-50">

                        {busy ? (
                            <>
                                <LoaderCircle size={18}
                                    className="animate-spin" />
                                Saving...
                            </>
                        ) : (
                            <>
                                <Save size={18} />
                                {isEditing
                                    ? "Save changes"
                                    : "Create event"}
                            </>
                        )}
                    </button>

                </div>

            </form>
        </AdminDialog>
    );
}
