
const request = require("supertest");
const jwt = require("jsonwebtoken");

const app = require("../src/app");
const prisma = require("../src/config/db");
const resetDatabase = require("./resetDatabase");

let user;
let otherUser;
let admin;
let userToken;
let otherToken;
let adminToken;
let event;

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

async function createUser(email, role = "USER") {
    return prisma.user.create({
        data: {
            name: email.split("@")[0],
            email,
            password: "test-fixture-only",
            role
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

function book(tickets, token = userToken) {
    return api(
        "post",
        `/api/events/${event.id}/book`,
        token
    ).send({ tickets });
}

function cancel(bookingId, token = userToken) {
    return api(
        "post",
        `/api/bookings/${bookingId}/cancel`,
        token
    );
}

async function getSeats() {
    const saved = await prisma.event.findUnique({
        where: { id: event.id }
    });

    return saved.availableSeats;
}

async function seedBooking(owner = user) {
    return prisma.booking.create({
        data: {
            userId: owner.id,
            eventId: event.id,
            tickets: 2,
            totalPricePaise: 100000,
            status: "CONFIRMED"
        }
    });
}

beforeEach(async () => {
    await resetDatabase();

    user = await createUser("user@example.com");
    otherUser = await createUser("other@example.com");
    admin = await createUser("admin@example.com", "ADMIN");

    userToken = createToken(user);
    otherToken = createToken(otherUser);
    adminToken = createToken(admin);

    event = await prisma.event.create({
        data: {
            eventCode: "EVT-BOOK-001",
            name: "Music Festival",
            venue: "City Arena",
            category: "Concert",
            dateTime: new Date(Date.now() + 86400000),
            ticketPricePaise: 50000,
            availableSeats: 10
        }
    });
});

afterAll(async () => {
    await prisma.$disconnect();
});

describe("Booking API Authorization", () => {

    test.each([
        ["post", "/api/events/1/book"],
        ["post", "/api/events/1/add-seats"],
        ["get", "/api/bookings/me"],
        ["post", "/api/bookings/1/cancel"]
    ])("should protect %s %s", async (method, path) => {
        await api(method, path, null).expect(401);
    });

    test("should restrict add seats to admins", async () => {
        await api(
            "post",
            `/api/events/${event.id}/add-seats`
        ).send({ seats: 5 }).expect(403);

        expect(await getSeats()).toBe(10);
    });

});

describe("Book Tickets", () => {

    test("should book tickets and deduct available seats", async () => {
        const response = await book(2);

        expect(response.statusCode).toBe(201);
        expect(response.body.booking.tickets).toBe(2);
        expect(response.body.booking.totalPrice).toBe(1000);
        expect(response.body.booking.status).toBe("CONFIRMED");
        expect(response.body.booking.userId).toBe(user.id);
        expect(response.body.booking.eventId).toBe(event.id);
        expect(response.body.booking.bookedAt).toBeDefined();

        expect(await getSeats()).toBe(8);

        const saved = await prisma.booking.findUnique({
            where: { id: response.body.booking.id }
        });

        expect(saved.totalPricePaise).toBe(100000);
    });

    test.each([
        0,
        -1,
        1.5,
        "2",
        null,
        undefined,
        2147483648
    ])("should reject invalid ticket count: %p", async (tickets) => {
        await book(tickets).expect(400);

        expect(await getSeats()).toBe(10);
        expect(await prisma.booking.count()).toBe(0);
    });

    test("should reject booking more than available seats", async () => {
        await book(11).expect(409);

        expect(await getSeats()).toBe(10);
        expect(await prisma.booking.count()).toBe(0);
    });

    test("should reject past event booking", async () => {
        await prisma.event.update({
            where: { id: event.id },
            data: {
                dateTime: new Date(Date.now() - 86400000)
            }
        });

        await book(2).expect(400);

        expect(await getSeats()).toBe(10);
        expect(await prisma.booking.count()).toBe(0);
    });

    test("should reject deleted event booking", async () => {
        await prisma.event.update({
            where: { id: event.id },
            data: { deletedAt: new Date() }
        });

        await book(2).expect(404);
        expect(await getSeats()).toBe(10);
    });

    test("should reject booking a missing event", async () => {
        await api("post", "/api/events/999999/book")
            .send({ tickets: 2 })
            .expect(404);
    });

    test("should reject invalid event ID", async () => {
        await api("post", "/api/events/abc/book")
            .send({ tickets: 2 })
            .expect(400);
    });

    test("should roll back seats when total price exceeds storage limit", async () => {
        await prisma.event.update({
            where: { id: event.id },
            data: { ticketPricePaise: 2147483647 }
        });

        await book(2).expect(400);

        expect(await getSeats()).toBe(10);
        expect(await prisma.booking.count()).toBe(0);
    });

    test("should prevent concurrent overbooking", async () => {
        const responses = await Promise.all([
            book(7),
            book(7, otherToken)
        ]);

        const statuses = responses
            .map(response => response.statusCode)
            .sort((a, b) => a - b);

        expect(statuses).toEqual([201, 409]);
        expect(await getSeats()).toBe(3);
        expect(await prisma.booking.count()).toBe(1);
    });

    test("should preserve the original booking price", async () => {
        await book(2).expect(201);

        await prisma.event.update({
            where: { id: event.id },
            data: { ticketPricePaise: 80000 }
        });

        const response = await api(
            "get", "/api/bookings/me"
        );

        expect(response.statusCode).toBe(200);
        expect(response.body.bookings[0].totalPrice).toBe(1000);
    });

});

describe("My Bookings", () => {

    test("should return only the logged-in user's bookings", async () => {
        await seedBooking(user);
        await seedBooking(otherUser);

        const response = await api(
            "get", "/api/bookings/me"
        );

        expect(response.statusCode).toBe(200);
        expect(response.body.bookings).toHaveLength(1);
        expect(response.body.bookings[0].userId).toBe(user.id);
        expect(response.body.bookings[0].event.name).toBe(
            "Music Festival"
        );
    });

    test("should return an empty list for a user without bookings", async () => {
        const response = await api(
            "get", "/api/bookings/me"
        );

        expect(response.statusCode).toBe(200);
        expect(response.body.bookings).toEqual([]);
    });

});

describe("Cancel Booking", () => {

    test("should cancel booking and restore seats", async () => {
        const created = await book(2).expect(201);
        const bookingId = created.body.booking.id;

        expect(await getSeats()).toBe(8);

        const response = await cancel(bookingId);

        expect(response.statusCode).toBe(200);
        expect(response.body.booking.status).toBe("CANCELLED");
        expect(await getSeats()).toBe(10);

        const saved = await prisma.booking.findUnique({
            where: { id: bookingId }
        });

        expect(saved.status).toBe("CANCELLED");
    });

    test("should reject cancellation by another user", async () => {
        const created = await book(2).expect(201);

        await cancel(
            created.body.booking.id,
            otherToken
        ).expect(403);

        expect(await getSeats()).toBe(8);
    });

    test("should reject double cancellation", async () => {
        const created = await book(2).expect(201);
        const id = created.body.booking.id;

        await cancel(id).expect(200);
        await cancel(id).expect(409);

        expect(await getSeats()).toBe(10);
    });

    test("should reject cancellation after the event starts", async () => {
        const created = await book(2).expect(201);

        await prisma.event.update({
            where: { id: event.id },
            data: {
                dateTime: new Date(Date.now() - 86400000)
            }
        });

        await cancel(created.body.booking.id).expect(400);

        expect(await getSeats()).toBe(8);
    });

    test("should allow cancellation of a deleted future event", async () => {
        const created = await book(2).expect(201);

        await prisma.event.update({
            where: { id: event.id },
            data: { deletedAt: new Date() }
        });

        await cancel(created.body.booking.id).expect(200);
        expect(await getSeats()).toBe(10);
    });

    test("should return 404 for a missing booking", async () => {
        await cancel(999999).expect(404);
    });

    test("should prevent concurrent double cancellation", async () => {
        const created = await book(2).expect(201);
        const id = created.body.booking.id;

        const responses = await Promise.all([
            cancel(id),
            cancel(id)
        ]);

        const statuses = responses
            .map(response => response.statusCode)
            .sort((a, b) => a - b);

        expect(statuses).toEqual([200, 409]);
        expect(await getSeats()).toBe(10);
    });

    test("should reject invalid booking ID", async () => {
        await cancel("abc").expect(400);
    });

});

describe("Add Seats", () => {

    test("should allow admin to add seats", async () => {
        const response = await api(
            "post",
            `/api/events/${event.id}/add-seats`,
            adminToken
        ).send({ seats: 50 });

        expect(response.statusCode).toBe(200);
        expect(response.body.event.availableSeats).toBe(60);
        expect(await getSeats()).toBe(60);
    });

    test.each([
        0,
        -5,
        1.5,
        "5",
        null
    ])("should reject invalid seat count: %p", async (seats) => {
        await api(
            "post",
            `/api/events/${event.id}/add-seats`,
            adminToken
        ).send({ seats }).expect(400);

        expect(await getSeats()).toBe(10);
    });

    test("should return 404 when adding seats to a missing event", async () => {
        await api(
            "post",
            "/api/events/999999/add-seats",
            adminToken
        ).send({ seats: 5 }).expect(404);
    });

    test("should reject adding seats to a deleted event", async () => {
        await prisma.event.update({
            where: { id: event.id },
            data: { deletedAt: new Date() }
        });

        await api(
            "post",
            `/api/events/${event.id}/add-seats`,
            adminToken
        ).send({ seats: 5 }).expect(404);
    });

    test("should reject seat count exceeding the database limit", async () => {
        await api(
            "post",
            `/api/events/${event.id}/add-seats`,
            adminToken
        ).send({ seats: 2147483647 }).expect(409);

        expect(await getSeats()).toBe(10);
    });

});
