
const request = require("supertest");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const app = require("../src/app");
const prisma = require("../src/config/db");
const resetDatabase = require("./resetDatabase");

const userData = {
    name: "Test User",
    email: "user@example.com",
    password: "TestPassword123"
};

beforeEach(async () => {
    await resetDatabase();
});

afterAll(async () => {
    await prisma.$disconnect();
});

describe("User Registration", () => {

    test("should register a new user", async () => {
        const response = await request(app)
            .post("/api/auth/register")
            .send(userData);

        expect(response.statusCode).toBe(201);
        expect(response.body.user.email).toBe(userData.email);
        expect(response.body.user.role).toBe("USER");
        expect(response.body.user.password).toBeUndefined();

        const user = await prisma.user.findUnique({
            where: { email: userData.email }
        });

        expect(user).not.toBeNull();
        expect(user.password).not.toBe(userData.password);

        expect(
            await bcrypt.compare(userData.password, user.password)
        ).toBe(true);
    });

    test("should reject duplicate email", async () => {
        await request(app)
            .post("/api/auth/register")
            .send(userData)
            .expect(201);

        const response = await request(app)
            .post("/api/auth/register")
            .send({
                ...userData,
                email: "USER@example.com"
            });

        expect(response.statusCode).toBe(409);
    });

    test.each([
        { name: "" },
        { email: "invalid-email" },
        { password: "123" }
    ])("should reject invalid registration: %j", async (invalid) => {
        const response = await request(app)
            .post("/api/auth/register")
            .send({ ...userData, ...invalid });

        expect(response.statusCode).toBe(400);
        expect(await prisma.user.count()).toBe(0);
    });

    test("should not allow public admin registration", async () => {
        const response = await request(app)
            .post("/api/auth/register")
            .send({
                ...userData,
                role: "ADMIN"
            });

        expect(response.statusCode).toBe(201);
        expect(response.body.user.role).toBe("USER");

        const user = await prisma.user.findUnique({
            where: { email: userData.email }
        });

        expect(user.role).toBe("USER");
    });

});

describe("User Login", () => {

    beforeEach(async () => {
        await prisma.user.create({
            data: {
                name: userData.name,
                email: userData.email,
                password: await bcrypt.hash(userData.password, 10)
            }
        });
    });

    test("should login and return a valid JWT", async () => {
        const response = await request(app)
            .post("/api/auth/login")
            .send({
                email: userData.email,
                password: userData.password
            });

        expect(response.statusCode).toBe(200);
        expect(response.body.token).toBeDefined();
        expect(response.body.user.password).toBeUndefined();

        const decoded = jwt.verify(
            response.body.token,
            process.env.JWT_SECRET
        );

        expect(decoded.sub).toBe(
            String(response.body.user.id)
        );

        expect(decoded.role).toBe("USER");
    });

    test("should reject incorrect password", async () => {
        const response = await request(app)
            .post("/api/auth/login")
            .send({
                email: userData.email,
                password: "WrongPassword"
            });

        expect(response.statusCode).toBe(401);
    });

    test("should reject unregistered email", async () => {
        const response = await request(app)
            .post("/api/auth/login")
            .send({
                email: "unknown@example.com",
                password: userData.password
            });

        expect(response.statusCode).toBe(401);
    });

    test("should reject missing credentials", async () => {
        const response = await request(app)
            .post("/api/auth/login")
            .send({});

        expect(response.statusCode).toBe(400);
    });

});
