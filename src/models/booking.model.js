const mongoose = require("mongoose");

// Order Status enum
const ORDER_STATUS = ["pending", "confirmed", "preparing", "delivered", "cancelled"];

// Payment Method enum
const PAYMENT_METHODS = ["cash", "card", "upi", "netbanking"];

const bookingSchema = new mongoose.Schema(
  {
    // User who placed the order
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    // User's country (for filtering)
    country: {
      type: String,
      enum: ["India", "America"],
      required: true,
    },

    // Restaurant reference
    restaurant: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Restaurant",
    },

    // Order items
    items: [
      {
        name: {
          type: String,
          required: true,
        },
        quantity: {
          type: Number,
          required: true,
          min: 1,
        },
        price: {
          type: Number,
          required: true,
        },
      },
    ],

    // Total amount
    totalAmount: {
      type: Number,
      required: true,
    },

    // Payment method
    paymentMethod: {
      type: String,
      enum: PAYMENT_METHODS,
      default: "cash",
    },

    // Order status
    status: {
      type: String,
      enum: ORDER_STATUS,
      default: "pending",
    },

    // Is order checked out (placed)
    isCheckedOut: {
      type: Boolean,
      default: false,
    },

    // Customer name (for backward compatibility)
    name: {
      type: String,
      trim: true,
    },

    // Customer phone (for backward compatibility)
    phone: {
      type: String,
      trim: true,
    },

    // Booking date (for backward compatibility)
    date: {
      type: Date,
    },

    // Booking time (for backward compatibility)
    time: {
      type: String,
    },

    // Number of guests (for backward compatibility)
    guests: {
      type: Number,
      min: 1,
      max: 20,
    },
  },
  {
    timestamps: true,
  }
);

// Index for querying orders by user, country, and status
bookingSchema.index({ user: 1, country: 1, status: 1 });
bookingSchema.index({ createdAt: -1 });

module.exports = mongoose.model("Booking", bookingSchema);
module.exports.ORDER_STATUS = ORDER_STATUS;
module.exports.PAYMENT_METHODS = PAYMENT_METHODS;
