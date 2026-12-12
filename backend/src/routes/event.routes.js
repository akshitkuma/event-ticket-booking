
const express = require("express");

const {
    authenticate,
    requireAdmin
} = require("../middleware/auth.middleware");

const {
    createEvent,
    getEvents,
    searchEvents,
    updateEvent,
    deleteEvent
} = require("../controllers/event.controller");

const {
    bookTickets,
    addSeats
} = require("../controllers/booking.controller");

const router = express.Router();

router.use(authenticate);

// Authenticated user routes
router.get("/", getEvents);
router.get("/search", searchEvents);
router.post("/:id/book", bookTickets);

// Admin-only routes
router.post("/", requireAdmin, createEvent);
router.put("/:id", requireAdmin, updateEvent);
router.delete("/:id", requireAdmin, deleteEvent);
router.post("/:id/add-seats", requireAdmin, addSeats);

module.exports = router;
