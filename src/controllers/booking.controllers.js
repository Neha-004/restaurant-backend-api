const Booking = require("../models/booking.model");

// =============================
// CREATE BOOKING
// =============================
const createBooking = async (req, res) => {
  try {
    const { tableNumber, name, phone, date, time, guests } = req.body;

    if (!tableNumber || !name || !phone || !date || !time || !guests) {
      return res.status(400).json({
        success: false,
        message: "All fields are required",
      });
    }

    // Prevent double booking
    const existingBooking = await Booking.findOne({
      tableNumber,
      date: new Date(date),
      time,
      status: "booked",
    });

    if (existingBooking) {
      return res.status(400).json({
        success: false,
        message: "This table is already booked for selected date and time",
      });
    }

    const booking = await Booking.create({
      tableNumber,
      name,
      phone,
      date,
      time,
      guests,
      status: "booked",
    });

    res.status(201).json({
      success: true,
      message: "Booking created successfully",
      data: booking,
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server Error",
      error: error.message,
    });
  }
};


// =============================
// GET ALL BOOKINGS (with filter + pagination)
// =============================
const getAllBookings = async (req, res) => {
  try {
    const { page = 1, limit = 10, status } = req.query;

    const query = {};
    if (status) {
      query.status = status;
    }

    const bookings = await Booking.find(query)
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Booking.countDocuments(query);

    res.status(200).json({
      success: true,
      total,
      page: Number(page),
      pages: Math.ceil(total / limit),
      data: bookings,
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};


// =============================
// GET BOOKING BY ID
// =============================
const getBookingById = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found",
      });
    }

    res.status(200).json({
      success: true,
      data: booking,
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};


// =============================
// UPDATE BOOKING
// =============================
const updateBooking = async (req, res) => {
  try {
    const booking = await Booking.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Booking updated successfully",
      data: booking,
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};


// =============================
// DELETE BOOKING
// =============================
const deleteBooking = async (req, res) => {
  try {
    const booking = await Booking.findByIdAndDelete(req.params.id);

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Booking deleted successfully",
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};


// =============================
// CHECK TABLE AVAILABILITY
// =============================
const checkAvailability = async (req, res) => {
  try {
    const { tableNumber, date, time } = req.query;

    if (!tableNumber || !date || !time) {
      return res.status(400).json({
        success: false,
        message: "Missing required fields",
      });
    }

    const existingBooking = await Booking.findOne({
      tableNumber,
      date: new Date(date),
      time,
      status: "booked",
    });

    res.status(200).json({
      success: true,
      available: !existingBooking,
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};


// =============================
// EXPORTS
// =============================
module.exports = {
  createBooking,
  getAllBookings,
  getBookingById,
  updateBooking,
  deleteBooking,
  checkAvailability,
};
