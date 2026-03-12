const Restaurant = require("../models/restaurant.model");

// =============================
// GET ALL RESTAURANTS
// =============================
const getRestaurants = async (req, res) => {
  try {
    const { country } = req.query;
    const query = {};

    // If user is not admin, filter by their country
    if (req.user && req.user.role !== "ADMIN") {
      query.country = req.user.country;
    } else if (country) {
      query.country = country;
    }

    const restaurants = await Restaurant.find(query).select("-menu");

    res.status(200).json({
      success: true,
      count: restaurants.length,
      data: restaurants,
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
// GET RESTAURANT BY ID
// =============================
const getRestaurantById = async (req, res) => {
  try {
    const restaurant = await Restaurant.findById(req.params.id);

    if (!restaurant) {
      return res.status(404).json({
        success: false,
        message: "Restaurant not found",
      });
    }

    // Check country access for non-admin users
    if (
      req.user &&
      req.user.role !== "ADMIN" &&
      restaurant.country !== req.user.country
    ) {
      return res.status(403).json({
        success: false,
        message: "Access denied to this restaurant",
      });
    }

    res.status(200).json({
      success: true,
      data: restaurant,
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
// GET MENU BY RESTAURANT ID
// =============================
const getMenuByRestaurantId = async (req, res) => {
  try {
    const { restaurantId } = req.params;

    const restaurant = await Restaurant.findById(restaurantId).select("name country menu");

    if (!restaurant) {
      return res.status(404).json({
        success: false,
        message: "Restaurant not found",
      });
    }

    // Check country access for non-admin users
    if (
      req.user &&
      req.user.role !== "ADMIN" &&
      restaurant.country !== req.user.country
    ) {
      return res.status(403).json({
        success: false,
        message: "Access denied to this restaurant's menu",
      });
    }

    res.status(200).json({
      success: true,
      restaurant: {
        id: restaurant._id,
        name: restaurant.name,
        country: restaurant.country,
      },
      menu: restaurant.menu,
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
// CREATE ORDER (ADD TO CART)
// =============================
const createOrder = async (req, res) => {
  try {
    const { restaurantId, items } = req.body;

    if (!restaurantId || !items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Restaurant ID and items are required",
      });
    }

    // Validate restaurant exists
    const restaurant = await Restaurant.findById(restaurantId);
    if (!restaurant) {
      return res.status(404).json({
        success: false,
        message: "Restaurant not found",
      });
    }

    // Check country access
    if (
      req.user.role !== "ADMIN" &&
      restaurant.country !== req.user.country
    ) {
      return res.status(403).json({
        success: false,
        message: "Cannot order from different country",
      });
    }

    // Calculate total amount
    let totalAmount = 0;
    const orderItems = [];

    for (const item of items) {
      const menuItem = restaurant.menu.find(
        (m) => m._id.toString() === item.menuItemId
      );

      if (!menuItem) {
        return res.status(400).json({
          success: false,
          message: `Menu item not found: ${item.menuItemId}`,
        });
      }

      if (!menuItem.available) {
        return res.status(400).json({
          success: false,
          message: `Menu item not available: ${menuItem.name}`,
        });
      }

      orderItems.push({
        name: menuItem.name,
        quantity: item.quantity,
        price: menuItem.price,
      });

      totalAmount += menuItem.price * item.quantity;
    }

    // Create order (cart)
    const Booking = require("../models/booking.model");
    const order = await Booking.create({
      user: req.user.id,
      country: req.user.country,
      restaurant: restaurantId,
      items: orderItems,
      totalAmount,
      status: "pending",
      isCheckedOut: false,
    });

    res.status(201).json({
      success: true,
      message: "Order created successfully",
      data: order,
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
// CHECKOUT / PLACE ORDER
// =============================
const checkoutOrder = async (req, res) => {
  try {
    const { orderId } = req.params;

    const Booking = require("../models/booking.model");
    const order = await Booking.findById(orderId);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    // Check ownership
    if (order.user.toString() !== req.user.id && req.user.role !== "ADMIN") {
      return res.status(403).json({
        success: false,
        message: "Not authorized to checkout this order",
      });
    }

    // Check if already checked out
    if (order.isCheckedOut) {
      return res.status(400).json({
        success: false,
        message: "Order already checked out",
      });
    }

    // Update order to checked out
    order.isCheckedOut = true;
    order.status = "confirmed";
    await order.save();

    res.status(200).json({
      success: true,
      message: "Order placed successfully",
      data: order,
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
// CANCEL ORDER
// =============================
const cancelOrder = async (req, res) => {
  try {
    const { orderId } = req.params;

    const Booking = require("../models/booking.model");
    const order = await Booking.findById(orderId);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    // Check ownership or admin
    if (order.user.toString() !== req.user.id && req.user.role !== "ADMIN") {
      return res.status(403).json({
        success: false,
        message: "Not authorized to cancel this order",
      });
    }

    // Check if order can be cancelled
    if (order.status === "delivered" || order.status === "cancelled") {
      return res.status(400).json({
        success: false,
        message: "Order cannot be cancelled",
      });
    }

    // Update order status
    order.status = "cancelled";
    await order.save();

    res.status(200).json({
      success: true,
      message: "Order cancelled successfully",
      data: order,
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
// UPDATE PAYMENT METHOD
// =============================
const updatePaymentMethod = async (req, res) => {
  try {
    const { orderId } = req.params;
    const { paymentMethod } = req.body;

    const validPaymentMethods = ["cash", "card", "upi", "netbanking"];
    if (!paymentMethod || !validPaymentMethods.includes(paymentMethod)) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment method",
      });
    }

    const Booking = require("../models/booking.model");
    const order = await Booking.findById(orderId);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    // Only ADMIN can update payment method
    if (req.user.role !== "ADMIN") {
      return res.status(403).json({
        success: false,
        message: "Only admin can update payment method",
      });
    }

    order.paymentMethod = paymentMethod;
    await order.save();

    res.status(200).json({
      success: true,
      message: "Payment method updated successfully",
      data: order,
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
// GET ALL ORDERS (with country filtering)
// =============================
const getAllOrders = async (req, res) => {
  try {
    const { page = 1, limit = 10, status } = req.query;

    // Build query based on user role
    let query = {};

    // Admin sees all, others see only their country's orders
    if (req.user.role !== "ADMIN") {
      query.country = req.user.country;
    }

    if (status) {
      query.status = status;
    }

    const orders = await Booking.find(query)
      .populate("user", "name email")
      .populate("restaurant", "name")
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Booking.countDocuments(query);

    res.status(200).json({
      success: true,
      total,
      page: Number(page),
      pages: Math.ceil(total / limit),
      data: orders,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};

// =============================
// GET ORDER BY ID
// =============================
const getOrderById = async (req, res) => {
  try {
    const Booking = require("../models/booking.model");
    const order = await Booking.findById(req.params.orderId)
      .populate("user", "name email country")
      .populate("restaurant", "name country");

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    // Check access
    if (
      req.user.role !== "ADMIN" &&
      order.country !== req.user.country
    ) {
      return res.status(403).json({
        success: false,
        message: "Access denied to this order",
      });
    }

    res.status(200).json({
      success: true,
      data: order,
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
  getRestaurants,
  getRestaurantById,
  getMenuByRestaurantId,
  createOrder,
  checkoutOrder,
  cancelOrder,
  updatePaymentMethod,
  getAllOrders,
  getOrderById,
};
