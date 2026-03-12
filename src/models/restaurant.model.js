const mongoose = require("mongoose");

// Menu Item Schema
const menuItemSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      trim: true,
    },
    price: {
      type: Number,
      required: true,
      min: 0,
    },
    category: {
      type: String,
      enum: ["appetizer", "main_course", "dessert", "beverage"],
      default: "main_course",
    },
    available: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

// Restaurant Schema
const restaurantSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      trim: true,
    },
    country: {
      type: String,
      enum: ["India", "America"],
      required: true,
    },
    address: {
      type: String,
      trim: true,
    },
    cuisine: {
      type: String,
      trim: true,
    },
    rating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    menu: [menuItemSchema],
  },
  { timestamps: true }
);

// Index for searching by country
restaurantSchema.index({ country: 1, name: "text" });

module.exports = mongoose.model("Restaurant", restaurantSchema);
