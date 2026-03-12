const express = require("express");
const router = express.Router();

const {
  createBooking,
  getAllBookings,
  getBookingById,
  updateBooking,
  deleteBooking,
  checkAvailability,
} = require("../controllers/booking.controllers");

const { protect, authorize } = require("../middlewares/auth.middleware");

// Protect all routes
router.use(protect);

// Create booking - All authenticated users
router.post("/", authorize("ADMIN", "MANAGER", "MEMBER"), createBooking);

// Get all bookings - With country filtering
router.get("/", authorize("ADMIN", "MANAGER", "MEMBER"), getAllBookings);

// Get booking by ID - With country filtering
router.get("/:id", authorize("ADMIN", "MANAGER", "MEMBER"), getBookingById);

// Update booking - ADMIN and MANAGER only
router.put("/:id", authorize("ADMIN", "MANAGER"), updateBooking);

// Delete booking - ADMIN and MANAGER only
router.delete("/:id", authorize("ADMIN", "MANAGER"), deleteBooking);

// Check availability - All authenticated users
router.get("/availability/check", authorize("ADMIN", "MANAGER", "MEMBER"), checkAvailability);

module.exports = router;
