
const request = require("supertest");
const jwt = require("jsonwebtoken");

const app = require("../src/app");
const prisma = require("../src/config/db");
const resetDatabase = require("./resetDatabase");

let user;
let admin;
let userToken;
let adminToken;

const now = Date.now();

function future(days) {
    return new Date(now + days * 24 * 60 * 60 * 1000);
}

function createToken(account) {
    return jwt.sign(
        { role: account.role },
        process.env.JWT_SECRET,
        {
            subject: String(account.id),
            expiresIn: "1h"
        }
    );
}

function eventData(overrides = {}) {
    return {
        eventCode: "EVT-001",
        name: "Rock Music Festival",
        venue: "City Arena",
        category: "Concert",
        dateTime: future(2).toISOString(),
        ticketPrice: 499.99,
        availableSeats: 100,
        ...overrides
    };
}

async function seedEvent(overrides = {}) {
    return prisma.event.create({
        data: {
            eventCode: "EVT-001",
            name: "Rock Music Festival",
            venue: "City Arena",
            category: "Concert",
            dateTime: future(2),
            ticketPricePaise: 49999,
            availableSeats: 100,
            ...overrides
        }
    });
}

function api(method, path, token = userToken) {
    const req = request(app)[method](path);

    if (token) {
        req.set("Authorization", `Bearer ${token}`);
    }

    return req;
}

beforeEach(async () => {
    await resetDatabase();

    user = await prisma.user.create({
        data: {
            name: "Test User",
            email: "user@example.com",
            password: "test-fixture-only",
            role: "USER"
        }
    });

    admin = await prisma.user.create({
        data: {
            name: "Test Admin",
            email: "admin@example.com",
            password: "test-fixture-only",
            role: "ADMIN"
        }
    });

    userToken = createToken(user);
    adminToken = createToken(admin);
});

afterAll(async () => {
    await prisma.$disconnect();
});

describe("Event API Authorization", () => {

    test.each([
        ["get", "/api/events"],
        ["get", "/api/events/search"],
        ["post", "/api/events"],
        ["put", "/api/events/1"],
        ["delete", "/api/events/1"]
    ])("should protect %s %s", async (method, path) => {
        await api(method, path, null).expect(401);
    });

    test.each([
        ["post", "/api/events"],
        ["put", "/api/events/1"],
        ["delete", "/api/events/1"]
    ])("should restrict %s %s to admins", async (method, path) => {
        await api(method, path).expect(403);
    });

});

describe("Create Event", () => {

    test("should allow admin to create an event", async () => {
        const response = await api(
            "post", "/api/events", adminToken
        ).send(eventData());

        expect(response.statusCode).toBe(201);
        expect(response.body.event.id).toBeDefined();
        expect(response.body.event.eventCode).toBe("EVT-001");
        expect(response.body.event.ticketPrice).toBe(499.99);
        expect(response.body.event.availableSeats).toBe(100);

        const event = await prisma.event.findUnique({
            where: { eventCode: "EVT-001" }
        });

        expect(event.ticketPricePaise).toBe(49999);
    });

    test.each([
        { eventCode: "" },
        { name: "" },
        { venue: "" },
        { category: "" },
        { dateTime: "invalid-date" },
        { ticketPrice: -100 },
        { ticketPrice: 10.123 },
        { availableSeats: -5 },
        { availableSeats: 2.5 }
    ])("should reject invalid event data: %j", async (invalid) => {
        const response = await api(
            "post", "/api/events", adminToken
        ).send(eventData(invalid));

        expect(response.statusCode).toBe(400);
        expect(await prisma.event.count()).toBe(0);
    });

    test("should reject duplicate event code", async () => {
        await seedEvent();

        const response = await api(
            "post", "/api/events", adminToken
        ).send(eventData({ eventCode: "evt-001" }));

        expect(response.statusCode).toBe(409);
        expect(response.body.message).toBe(
            "Event code already exists"
        );

        expect(await prisma.event.count()).toBe(1);
    });

});

describe("View Events", () => {

    test("should return only upcoming non-deleted events", async () => {
        const upcoming = await seedEvent();

        await seedEvent({
            eventCode: "EVT-002",
            dateTime: future(-2)
        });

        await seedEvent({
            eventCode: "EVT-003",
            deletedAt: new Date()
        });

        const response = await api("get", "/api/events");

        expect(response.statusCode).toBe(200);
        expect(response.body.events).toHaveLength(1);
        expect(response.body.events[0].id).toBe(upcoming.id);
        expect(response.body.events[0].ticketPrice).toBe(499.99);
    });

});

describe("Search Events", () => {

    beforeEach(async () => {
        await seedEvent();

        await seedEvent({
            eventCode: "EVT-002",
            name: "Tech Conference",
            venue: "Convention Center",
            category: "Conference",
            dateTime: future(4),
            ticketPricePaise: 99900
        });

        await seedEvent({
            eventCode: "EVT-003",
            name: "Cricket Match",
            venue: "Sports Stadium",
            category: "Sports",
            dateTime: future(6),
            ticketPricePaise: 19900
        });
    });

    test.each([
        { name: "rock" },
        { venue: "Arena" },
        { category: "concert" },
        {
            startDate: future(1).toISOString(),
            endDate: future(3).toISOString()
        },
        { minPrice: 400, maxPrice: 600 }
    ])("should filter events by %j", async (filters) => {
        const response = await api(
            "get", "/api/events/search"
        ).query(filters);

        expect(response.statusCode).toBe(200);
        expect(response.body.events).toHaveLength(1);
        expect(response.body.events[0].eventCode).toBe("EVT-001");
    });

    test("should combine multiple filters", async () => {
        const response = await api(
            "get", "/api/events/search"
        ).query({
            name: "Rock",
            category: "Concert",
            minPrice: 400,
            maxPrice: 600,
            startDate: future(2).toISOString().slice(0, 10),
            endDate: future(2).toISOString().slice(0, 10)
        });

        expect(response.statusCode).toBe(200);
        expect(response.body.events).toHaveLength(1);
        expect(response.body.events[0].eventCode).toBe("EVT-001");
    });

    test.each([
        { minPrice: 1000, maxPrice: 100 },
        { minPrice: -10 },
        { startDate: "invalid" },
        {
            startDate: future(5).toISOString(),
            endDate: future(3).toISOString()
        }
    ])("should reject invalid filters: %j", async (filters) => {
        await api("get", "/api/events/search")
            .query(filters)
            .expect(400);
    });

});

describe("Update Event", () => {

    test("should allow admin to update event details", async () => {
        const event = await seedEvent();

        const response = await api(
            "put",
            `/api/events/${event.id}`,
            adminToken
        ).send({
            name: "Updated Music Festival",
            ticketPrice: 599.99
        });

        expect(response.statusCode).toBe(200);
        expect(response.body.event.name).toBe(
            "Updated Music Festival"
        );
        expect(response.body.event.ticketPrice).toBe(599.99);

        const updated = await prisma.event.findUnique({
            where: { id: event.id }
        });

        expect(updated.ticketPricePaise).toBe(59999);
    });

    test("should reject duplicate event code during update", async () => {
        await seedEvent();

        const second = await seedEvent({
            eventCode: "EVT-002"
        });

        const response = await api(
            "put",
            `/api/events/${second.id}`,
            adminToken
        ).send({ eventCode: "EVT-001" });

        expect(response.statusCode).toBe(409);
        expect(response.body.message).toBe(
            "Event code already exists"
        );
    });

    test("should reject empty event update", async () => {
        const event = await seedEvent();

        await api(
            "put",
            `/api/events/${event.id}`,
            adminToken
        ).send({}).expect(400);
    });

});

describe("Event ID Validation", () => {

    test.each(["put", "delete"])(
        "should return 404 for missing event during %s",
        async (method) => {
            const response = await api(
                method,
                "/api/events/999999",
                adminToken
            ).send({ name: "Updated Event" });

            expect(response.statusCode).toBe(404);
            expect(response.body.message).toBe("Event not found");
        }
    );

    test("should reject an invalid event ID", async () => {
        await api(
            "delete",
            "/api/events/abc",
            adminToken
        ).expect(400);
    });

});

describe("Delete Event", () => {

    test("should delete event without losing booking history", async () => {
        const event = await seedEvent();

        const booking = await prisma.booking.create({
            data: {
                userId: user.id,
                eventId: event.id,
                tickets: 2,
                totalPricePaise: 99998,
                status: "CONFIRMED"
            }
        });

        const response = await api(
            "delete",
            `/api/events/${event.id}`,
            adminToken
        );

        expect(response.statusCode).toBe(200);

        const deleted = await prisma.event.findUnique({
            where: { id: event.id }
        });

        expect(deleted.deletedAt).not.toBeNull();

        const savedBooking = await prisma.booking.findUnique({
            where: { id: booking.id }
        });

        expect(savedBooking).not.toBeNull();

        const events = await api("get", "/api/events");

        expect(events.body.events).toHaveLength(0);
    });

});
