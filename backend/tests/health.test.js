const express = require("express");

const router = express.Router();

router.get("/", (req, res) => {
    res.status(200).json({
        status: "success",
        message: "Eventify API is running"
    });
});

module.exports = router;