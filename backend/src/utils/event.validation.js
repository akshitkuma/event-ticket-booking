
const MAX_INT = 2147483647;

class ValidationError extends Error {}

function readText(value, field) {
    if (typeof value !== "string" || !value.trim()) {
        throw new ValidationError(`${field} is required`);
    }

    return value.trim();
}

function priceToPaise(value) {
    if (
        typeof value !== "number" ||
        !Number.isFinite(value) ||
        value < 0
    ) {
        throw new ValidationError("Invalid ticket price");
    }

    const paise = Math.round(value * 100);

    if (
        Math.abs(value * 100 - paise) > 0.000001 ||
        paise > MAX_INT
    ) {
        throw new ValidationError(
            "Price must be valid and contain at most two decimal places"
        );
    }

    return paise;
}

function readSeats(value) {
    if (
        !Number.isInteger(value) ||
        value < 0 ||
        value > MAX_INT
    ) {
        throw new ValidationError(
            "Available seats must be a non-negative whole number"
        );
    }

    return value;
}

function readDate(value, allowDateOnly = false, endOfDay = false) {
    if (typeof value !== "string") {
        throw new ValidationError("Invalid date");
    }

    const dateOnly = /^\d{4}-\d{2}-\d{2}$/.test(value);

    const dateTimePattern =
        /^\d{4}-\d{2}-\d{2}T(?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d(?:\.\d{1,3})?)?(?:Z|[+-]\d{2}:\d{2})$/;

    if (
        !(dateOnly && allowDateOnly) &&
        !dateTimePattern.test(value)
    ) {
        throw new ValidationError(
            "Provide a valid ISO date and time"
        );
    }

    const calendarDate = new Date(
        `${value.slice(0, 10)}T00:00:00.000Z`
    );

    if (
        !Number.isFinite(calendarDate.getTime()) ||
        calendarDate.toISOString().slice(0, 10) !== value.slice(0, 10)
    ) {
        throw new ValidationError("Invalid calendar date");
    }

    const date = new Date(
        dateOnly
            ? `${value}T${endOfDay ? "23:59:59.999" : "00:00:00.000"}Z`
            : value
    );

    if (!Number.isFinite(date.getTime())) {
        throw new ValidationError("Invalid date");
    }

    return date;
}

function readEventId(value) {
    const id = Number(value);

    if (
        !/^\d+$/.test(value) ||
        !Number.isInteger(id) ||
        id < 1 ||
        id > MAX_INT
    ) {
        throw new ValidationError("Invalid event ID");
    }

    return id;
}

function validateEvent(body, partial = false) {
    if (!body || typeof body !== "object" || Array.isArray(body)) {
        throw new ValidationError("Invalid event data");
    }

    const data = {};

    const fields = ["eventCode", "name", "venue", "category"];

    for (const field of fields) {
        if (!partial || body[field] !== undefined) {
            const value = readText(body[field], field);

            data[field] = field === "eventCode"
                ? value.toUpperCase()
                : value;
        }
    }

    if (!partial || body.dateTime !== undefined) {
        data.dateTime = readDate(body.dateTime);
    }

    if (!partial || body.ticketPrice !== undefined) {
        data.ticketPricePaise = priceToPaise(body.ticketPrice);
    }

    if (!partial || body.availableSeats !== undefined) {
        data.availableSeats = readSeats(body.availableSeats);
    }

    if (Object.keys(data).length === 0) {
        throw new ValidationError("No event details provided");
    }

    return data;
}

function readPriceFilter(value) {
    if (
        typeof value !== "string" ||
        !/^\d+(?:\.\d{1,2})?$/.test(value)
    ) {
        throw new ValidationError("Invalid price filter");
    }

    return priceToPaise(Number(value));
}

function buildEventFilters(query = {}) {
    const where = {
        deletedAt: null,
        dateTime: {
            gt: new Date()
        }
    };

    for (const field of ["name", "venue", "category"]) {
        if (query[field] !== undefined) {
            where[field] = {
                contains: readText(query[field], field)
            };
        }
    }

    if (query.startDate !== undefined) {
        where.dateTime.gte = readDate(query.startDate, true);
    }

    if (query.endDate !== undefined) {
        where.dateTime.lte = readDate(query.endDate, true, true);
    }

    if (
        where.dateTime.gte &&
        where.dateTime.lte &&
        where.dateTime.gte > where.dateTime.lte
    ) {
        throw new ValidationError(
            "Start date must be before or equal to end date"
        );
    }

    const price = {};

    if (query.minPrice !== undefined) {
        price.gte = readPriceFilter(query.minPrice);
    }

    if (query.maxPrice !== undefined) {
        price.lte = readPriceFilter(query.maxPrice);
    }

    if (
        price.gte !== undefined &&
        price.lte !== undefined &&
        price.gte > price.lte
    ) {
        throw new ValidationError(
            "Minimum price cannot exceed maximum price"
        );
    }

    if (Object.keys(price).length > 0) {
        where.ticketPricePaise = price;
    }

    return where;
}

module.exports = {
    ValidationError,
    validateEvent,
    readEventId,
    buildEventFilters
};
