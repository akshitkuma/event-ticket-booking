const request = require("supertest");
const app = require("../src/app");

describe("Health Check API", () => {

    test("should return server status successfully", async () => {

        const response = await request(app)
            .get("/api/health");

        expect(response.statusCode).toBe(200);

        expect(response.body).toEqual({
            status: "success",
            message: "Eventify API is running"
        });

    });

});