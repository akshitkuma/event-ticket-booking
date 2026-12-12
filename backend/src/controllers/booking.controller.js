
const bookingService = require("../services/booking.service");

function handleBookingError(error, res, next) {
    if (error instanceof bookingService.BookingError) {
        return res.status(error.statusCode).json({
            message: error.message
        });
    }

    if (["P1008", "P2028", "P2034"].includes(error.code)) {
        return res.status(503).json({
            message: "Database temporarily busy. Please try again."
        });
    }

    next(error);
}

// Book tickets
async function bookTickets(req, res, next) {
    try {
        const booking = await bookingService.bookTickets(
            req.user.id,
            req.params.id,
            req.body?.tickets
        );

        return res.status(201).json({
            message: "Booking confirmed successfully",
            booking
        });

    } catch (error) {
        handleBookingError(error, res, next);
    }
}

// View personal bookings
async function getMyBookings(req, res, next) {
    try {
        const bookings = await bookingService.getMyBookings(
            req.user.id
        );

        return res.status(200).json({
            bookings
        });

    } catch (error) {
        handleBookingError(error, res, next);
    }
}

// Cancel booking
async function cancelBooking(req, res, next) {
    try {
        const booking = await bookingService.cancelBooking(
            req.user.id,
            req.params.id
        );

        return res.status(200).json({
            message: "Booking cancelled successfully",
            booking
        });

    } catch (error) {
        handleBookingError(error, res, next);
    }
}

// Add seats
async function addSeats(req, res, next) {
    try {
        const event = await bookingService.addSeats(
            req.params.id,
            req.body?.seats
        );

        return res.status(200).json({
            message: "Seats added successfully",
            event
        });

    } catch (error) {
        handleBookingError(error, res, next);
    }
}

module.exports = {
    bookTickets,
    getMyBookings,
    cancelBooking,
    addSeats
};
