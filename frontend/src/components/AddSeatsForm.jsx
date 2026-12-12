
import { useState } from "react";

import {
    PlusCircle,
    LoaderCircle
} from "lucide-react";

import AdminDialog from "./AdminDialog";

export default function AddSeatsForm({
    event,
    busy,
    error,
    onClose,
    onSave
}) {
    const [seats, setSeats] = useState("1");

    const quantity = Number(seats);

    const valid =
        Number.isInteger(quantity) &&
        quantity > 0 &&
        quantity <= 2147483647 - event.availableSeats;

    function handleSubmit(e) {
        e.preventDefault();

        if (!busy && valid) {
            onSave(quantity);
        }
    }

    return (
        <AdminDialog
            title="Add seats"
            subtitle={event.name}
            busy={busy}
            error={error}
            onClose={onClose}
        >

            <form onSubmit={handleSubmit}
                className="space-y-5">

                <div className="rounded-2xl
                    bg-violet-50 p-5">

                    <p className="text-sm text-violet-700">
                        Current available seats
                    </p>

                    <p className="mt-1 text-3xl font-bold
                        text-violet-900">

                        {event.availableSeats}
                    </p>
                </div>

                <div>
                    <label
                        htmlFor="additional-seats"
                        className="mb-2 block text-sm
                            font-medium text-slate-600">

                        Number of seats
                    </label>

                    <input
                        id="additional-seats"
                        type="number"
                        min="1"
                        max={2147483647 - event.availableSeats}
                        step="1"
                        value={seats}
                        disabled={busy}
                        onChange={e => setSeats(e.target.value)}
                        className="w-full rounded-xl border
                            border-slate-200 p-3 outline-none
                            focus:border-violet-500"
                        required
                    />
                </div>

                <div className="flex items-center
                    justify-between rounded-xl
                    bg-emerald-50 p-4">

                    <p className="text-sm text-emerald-800">
                        Estimated new available seats
                    </p>

                    <p className="text-2xl font-bold
                        text-emerald-700">

                        {valid
                            ? event.availableSeats + quantity
                            : event.availableSeats}
                    </p>
                </div>

                <div className="flex justify-end gap-3">

                    <button
                        type="button"
                        disabled={busy}
                        onClick={onClose}
                        className="rounded-xl border
                            border-slate-200 px-5 py-3
                            text-sm font-medium text-slate-600
                            disabled:opacity-50">

                        Cancel
                    </button>

                    <button
                        type="submit"
                        disabled={busy || !valid}
                        className="flex items-center gap-2
                            rounded-xl bg-violet-600
                            px-5 py-3 text-sm font-semibold
                            text-white hover:bg-violet-700
                            disabled:opacity-50">

                        {busy ? (
                            <>
                                <LoaderCircle size={18}
                                    className="animate-spin" />
                                Adding...
                            </>
                        ) : (
                            <>
                                <PlusCircle size={18} />
                                Add seats
                            </>
                        )}
                    </button>

                </div>
            </form>
        </AdminDialog>
    );
}
