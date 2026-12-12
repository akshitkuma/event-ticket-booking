
const prisma = require("../config/db");

const {
    ValidationError,
    validateEvent,
    readEventId,
    buildEventFilters
} = require("../utils/event.validation");

function formatEvent(event) {
    const {
        ticketPricePaise,
        deletedAt,
        ...details
    } = event;

    return {
        ...details,
        ticketPrice: ticketPricePaise / 100
    };
}

function handleEventError(error, res, next) {
    if (error instanceof ValidationError) {
        return res.status(400).json({
            message: error.message
        });
    }

    if (error.code === "P2002") {
        return res.status(409).json({
            message: "Event code already exists"
        });
    }

    if (error.code === "P2025") {
        return res.status(404).json({
            message: "Event not found"
        });
    }

    next(error);
}

// Create a new event
async function createEvent(req, res, next) {
    try {
        const data = validateEvent(req.body);

        const event = await prisma.event.create({
            data
        });

        return res.status(201).json({
            message: "Event created successfully",
            event: formatEvent(event)
        });

    } catch (error) {
        handleEventError(error, res, next);
    }
}

// Get all upcoming events
async function getEvents(req, res, next) {
    try {
        const events = await prisma.event.findMany({
            where: buildEventFilters(),
            orderBy: [
                { dateTime: "asc" },
                { id: "asc" }
            ]
        });

        return res.status(200).json({
            events: events.map(formatEvent)
        });

    } catch (error) {
        handleEventError(error, res, next);
    }
}

// Search and filter upcoming events
async function searchEvents(req, res, next) {
    try {
        const where = buildEventFilters(req.query);

        const events = await prisma.event.findMany({
            where,
            orderBy: [
                { dateTime: "asc" },
                { id: "asc" }
            ]
        });

        return res.status(200).json({
            events: events.map(formatEvent)
        });

    } catch (error) {
        handleEventError(error, res, next);
    }
}

// Update event details
async function updateEvent(req, res, next) {
    try {
        const id = readEventId(req.params.id);
        const data = validateEvent(req.body, true);

        const event = await prisma.event.update({
            where: {
                id,
                deletedAt: null
            },
            data
        });

        return res.status(200).json({
            message: "Event updated successfully",
            event: formatEvent(event)
        });

    } catch (error) {
        handleEventError(error, res, next);
    }
}

// Soft delete an event
async function deleteEvent(req, res, next) {
    try {
        const id = readEventId(req.params.id);

        await prisma.event.update({
            where: {
                id,
                deletedAt: null
            },
            data: {
                deletedAt: new Date()
            }
        });

        return res.status(200).json({
            message: "Event deleted successfully"
        });

    } catch (error) {
        handleEventError(error, res, next);
    }
}

module.exports = {
    createEvent,
    getEvents,
    searchEvents,
    updateEvent,
    deleteEvent
};
