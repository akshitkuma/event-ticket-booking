
const express = require("express");
const request = require("supertest");
const jwt = require("jsonwebtoken");

const prisma = require("../src/config/db");
const resetDatabase = require("./resetDatabase");

const {
    authenticate,
    requireAdmin
} = require("../src/middleware/auth.middleware");

const app = express();

app.get("/protected", authenticate, (req, res) => {
    res.json({ id: req.user.id });
});

app.get("/admin", authenticate, requireAdmin, (req, res) => {
    res.json({ message: "Admin access granted" });
});

let user;
let admin;

function createToken(account, expiresIn = "1h", role = account.role) {
    return jwt.sign(
        { role },
        process.env.JWT_SECRET,
        {
            subject: String(account.id),
            expiresIn
        }
    );
}

beforeEach(async () => {
    await resetDatabase();

    user = await prisma.user.create({
        data: {
            name: "Normal User",
            email: "normal@example.com",
            password: "test-fixture-only",
            role: "USER"
        }
    });

    admin = await prisma.user.create({
        data: {
            name: "Admin User",
            email: "admin@example.com",
            password: "test-fixture-only",
            role: "ADMIN"
        }
    });
});

afterAll(async () => {
    await prisma.$disconnect();
});

describe("Authentication Middleware", () => {

    test("should reject requests without token", async () => {
        await request(app)
            .get("/protected")
            .expect(401);
    });

    test("should reject invalid token", async () => {
        await request(app)
            .get("/protected")
            .set("Authorization", "Bearer invalid-token")
            .expect(401);
    });

    test("should reject expired token", async () => {
        await request(app)
            .get("/protected")
            .set("Authorization", `Bearer ${createToken(user, "-1h")}`)
            .expect(401);
    });

    test("should allow a valid authenticated user", async () => {
        const response = await request(app)
            .get("/protected")
            .set("Authorization", `Bearer ${createToken(user)}`);

        expect(response.statusCode).toBe(200);
        expect(response.body.id).toBe(user.id);
    });

    test("should reject normal user from admin routes", async () => {
        await request(app)
            .get("/admin")
            .set("Authorization", `Bearer ${createToken(user)}`)
            .expect(403);
    });

    test("should allow admin access", async () => {
        await request(app)
            .get("/admin")
            .set("Authorization", `Bearer ${createToken(admin)}`)
            .expect(200);
    });

    test("should verify admin role from database", async () => {
        await request(app)
            .get("/admin")
            .set("Authorization", `Bearer ${createToken(user, "1h", "ADMIN")}`)
            .expect(403);
    });

});