
const bookingService = require("../services/booking.service");

// Reusable wrapper for booking controllers
function handleRequest(handler) {
    return async (req, res, next) => {
        try {
            await handler(req, res);
        } catch (error) {
            if (error instanceof bookingService.BookingError) {
                return res.status(error.statusCode).json({
                    message: error.message
                });
            }

            if (
                ["P1008", "P2028", "P2034"].includes(error.code)
            ) {
                return res.status(503).json({
                    message: "Database temporarily busy. Please try again."
                });
            }

            next(error);
        }
    };
}

// Book tickets
const bookTickets = handleRequest(async (req, res) => {
    const booking = await bookingService.bookTickets(
        req.user.id,
        req.params.id,
        req.body?.tickets
    );

    return res.status(201).json({
        message: "Booking confirmed successfully",
        booking
    });
});

// View personal bookings
const getMyBookings = handleRequest(async (req, res) => {
    const bookings = await bookingService.getMyBookings(
        req.user.id
    );

    return res.status(200).json({
        bookings
    });
});

// Cancel booking
const cancelBooking = handleRequest(async (req, res) => {
    const booking = await bookingService.cancelBooking(
        req.user.id,
        req.params.id
    );

    return res.status(200).json({
        message: "Booking cancelled successfully",
        booking
    });
});

// Add seats
const addSeats = handleRequest(async (req, res) => {
    const event = await bookingService.addSeats(
        req.params.id,
        req.body?.seats
    );

    return res.status(200).json({
        message: "Seats added successfully",
        event
    });
});

module.exports = {
    bookTickets,
    getMyBookings,
    cancelBooking,
    addSeats
};
