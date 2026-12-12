const express = require("express");
const cors = require("cors");

require("dotenv").config();

const app = express();

app.use(cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173"
}));

app.use(express.json());

app.get("/api/health", (req, res) => {
    res.status(200).json({
        status: "success",
        message: "Eventify API is running"
    });
});

module.exports = app;