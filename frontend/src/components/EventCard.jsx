
import {
    CalendarDays,
    MapPin,
    Ticket,
    Music,
    Trophy,
    Laptop,
    Theater,
    ArrowRight
} from "lucide-react";

import { formatPrice, formatDate } from "../utils/format";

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

export default function EventCard({ event, onBook, now }) {
    const style = categoryStyles[
        event.category.toLowerCase()
    ] || {
        Icon: Ticket,
        background: "from-slate-700 to-slate-500"
    };

    const Icon = style.Icon;

    const soldOut = event.availableSeats <= 0;

    const started =
        new Date(event.dateTime).getTime() <= now;

    return (
        <article className="flex flex-col overflow-hidden
            rounded-2xl border border-slate-200 bg-white
            shadow-sm transition hover:shadow-lg">

            <div className={`relative flex h-44 items-center
                justify-center bg-linear-to-br
                ${style.background}`}>

                <Icon size={65} className="text-white/80" />

                <span className="absolute left-4 top-4
                    rounded-full bg-white/90 px-3 py-1
                    text-xs font-semibold text-slate-700">

                    {event.category}
                </span>

                {!soldOut && !started && (
                    <span className="absolute right-4 top-4
                        rounded-full bg-black/20 px-3 py-1
                        text-xs font-medium text-white">

                        Available
                    </span>
                )}
            </div>

            <div className="flex flex-1 flex-col p-5">

                <p className="text-xs font-semibold
                    tracking-wide text-violet-600">

                    {event.eventCode}
                </p>

                <h3 className="mt-2 text-xl
                    font-bold text-slate-900">

                    {event.name}
                </h3>

                <div className="my-5 space-y-3
                    text-sm text-slate-500">

                    <div className="flex items-center gap-2">
                        <CalendarDays size={17} />
                        {formatDate(event.dateTime)}
                    </div>

                    <div className="flex items-center gap-2">
                        <MapPin size={17} />
                        {event.venue}
                    </div>

                    <div className="flex items-center gap-2">
                        <Ticket size={17} />

                        <span className={
                            event.availableSeats <= 10
                                ? "font-medium text-orange-600"
                                : "text-slate-500"
                        }>
                            {event.availableSeats} seats available
                        </span>
                    </div>
                </div>

                <div className="mt-auto border-t
                    border-slate-100 pt-4">

                    <p className="text-xs text-slate-500">
                        Price per ticket
                    </p>

                    <p className="mt-1 text-2xl font-bold">
                        {formatPrice(event.ticketPrice)}
                    </p>

                    <button
                        type="button"
                        disabled={soldOut || started}
                        onClick={() => onBook(event)}
                        className="mt-4 flex w-full items-center
                            justify-center gap-2 rounded-xl
                            bg-violet-600 py-3 text-sm
                            font-semibold text-white
                            hover:bg-violet-700
                            disabled:bg-slate-200
                            disabled:text-slate-500">

                        {started
                            ? "Event started"
                            : soldOut
                                ? "Sold out"
                                : "Book Now"}

                        {!soldOut && !started && (
                            <ArrowRight size={17} />
                        )}
                    </button>
                </div>
            </div>
        </article>
    );
}
