const express = require("express");

const {
    authenticate
} = require("../middleware/auth.middleware");

const {
    getMyBookings,
    cancelBooking
} = require("../controllers/booking.controller");

const router = express.Router();

router.use(authenticate);

router.get("/me", getMyBookings);
router.post("/:id/cancel", cancelBooking);

module.exports = router;