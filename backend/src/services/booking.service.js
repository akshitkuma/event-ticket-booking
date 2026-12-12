
const prisma = require("../config/db");
const formatEvent = require("../utils/formatEvent");

const MAX_INT = 2147483647;

class BookingError extends Error {
    constructor(statusCode, message) {
        super(message);
        this.statusCode = statusCode;
    }
}

// Serialize booking-related writes for local SQLite
let writeQueue = Promise.resolve();

function runTransaction(work) {
    const operation = writeQueue.then(() =>
        prisma.$transaction(work)
    );

    writeQueue = operation.then(
        () => undefined,
        () => undefined
    );

    return operation;
}

function validateId(value) {
    const id = Number(value);

    if (
        !/^\d+$/.test(String(value)) ||
        !Number.isInteger(id) ||
        id < 1 ||
        id > MAX_INT
    ) {
        throw new BookingError(400, "Invalid ID");
    }

    return id;
}

function validateQuantity(value, field) {
    if (
        !Number.isInteger(value) ||
        value < 1 ||
        value > MAX_INT
    ) {
        throw new BookingError(
            400,
            `${field} must be a positive whole number`
        );
    }

    return value;
}

function formatBooking(booking) {
    const {
        totalPricePaise,
        event,
        ...details
    } = booking;

    return {
        ...details,
        totalPrice: totalPricePaise / 100,
        event: formatEvent(event),
        eventDeleted: event.deletedAt !== null
    };
}

// Book tickets
async function bookTickets(userId, eventId, quantity) {
    const id = validateId(eventId);
    const tickets = validateQuantity(quantity, "Tickets");

    return runTransaction(async (tx) => {
        const now = new Date();

        // Deduct seats only if sufficient seats exist
        const updated = await tx.event.updateMany({
            where: {
                id,
                deletedAt: null,
                dateTime: { gt: now },
                availableSeats: { gte: tickets }
            },
            data: {
                availableSeats: { decrement: tickets }
            }
        });

        const event = await tx.event.findUnique({
            where: { id }
        });

        if (!event || event.deletedAt) {
            throw new BookingError(404, "Event not found");
        }

        if (updated.count === 0) {
            if (event.dateTime <= now) {
                throw new BookingError(
                    400,
                    "Cannot book a past event"
                );
            }

            throw new BookingError(
                409,
                "Insufficient available seats"
            );
        }

        const totalPricePaise =
            event.ticketPricePaise * tickets;

        if (totalPricePaise > MAX_INT) {
            throw new BookingError(
                400,
                "Total booking price exceeds allowed limit"
            );
        }

        const booking = await tx.booking.create({
            data: {
                userId,
                eventId: id,
                tickets,
                totalPricePaise,
                status: "CONFIRMED"
            },
            include: {
                event: true
            }
        });

        return formatBooking(booking);
    });
}

// Get bookings of logged-in user
async function getMyBookings(userId) {
    const bookings = await prisma.booking.findMany({
        where: {
            userId
        },
        include: {
            event: true
        },
        orderBy: [
            { bookedAt: "desc" },
            { id: "desc" }
        ]
    });

    return bookings.map(formatBooking);
}

// Cancel a booking
async function cancelBooking(userId, bookingId) {
    const id = validateId(bookingId);

    return runTransaction(async (tx) => {
        const now = new Date();

        // Update status only for eligible bookings
        const updated = await tx.booking.updateMany({
            where: {
                id,
                userId,
                status: "CONFIRMED",
                event: {
                    is: {
                        dateTime: { gt: now }
                    }
                }
            },
            data: {
                status: "CANCELLED"
            }
        });

        const booking = await tx.booking.findUnique({
            where: { id },
            include: {
                event: true
            }
        });

        if (!booking) {
            throw new BookingError(404, "Booking not found");
        }

        if (booking.userId !== userId) {
            throw new BookingError(
                403,
                "You can only cancel your own bookings"
            );
        }

        if (updated.count === 0) {
            if (booking.status === "CANCELLED") {
                throw new BookingError(
                    409,
                    "Booking is already cancelled"
                );
            }

            throw new BookingError(
                400,
                "Cannot cancel after the event starts"
            );
        }

        // Restore seats without exceeding the database limit
        const restored = await tx.event.updateMany({
            where: {
                id: booking.eventId,
                availableSeats: {
                    lte: MAX_INT - booking.tickets
                }
            },
            data: {
                availableSeats: {
                    increment: booking.tickets
                }
            }
        });

        if (restored.count === 0) {
            throw new BookingError(
                409,
                "Unable to restore seats"
            );
        }

        const cancelled = await tx.booking.findUnique({
            where: { id },
            include: {
                event: true
            }
        });

        return formatBooking(cancelled);
    });
}

// Add available seats to an event
async function addSeats(eventId, quantity) {
    const id = validateId(eventId);
    const seats = validateQuantity(quantity, "Seats");

    return runTransaction(async (tx) => {
        const updated = await tx.event.updateMany({
            where: {
                id,
                deletedAt: null,
                availableSeats: {
                    lte: MAX_INT - seats
                }
            },
            data: {
                availableSeats: {
                    increment: seats
                }
            }
        });

        const event = await tx.event.findUnique({
            where: { id }
        });

        if (!event || event.deletedAt) {
            throw new BookingError(404, "Event not found");
        }

        if (updated.count === 0) {
            throw new BookingError(
                409,
                "Available seats exceed allowed limit"
            );
        }

        return formatEvent(event);
    });
}

module.exports = {
    BookingError,
    bookTickets,
    getMyBookings,
    cancelBooking,
    addSeats
};
