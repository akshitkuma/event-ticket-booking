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

const router = express.Router();

// All event endpoints require authentication
router.use(authenticate);

// Authenticated user routes
router.get("/", getEvents);
router.get("/search", searchEvents);

// Admin-only routes
router.post("/", requireAdmin, createEvent);
router.put("/:id", requireAdmin, updateEvent);
router.delete("/:id", requireAdmin, deleteEvent);

module.exports = router;