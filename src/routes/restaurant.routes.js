const express = require("express");
const router = express.Router();

const {
  getRestaurants,
  getRestaurantById,
  getMenuByRestaurantId,
  createOrder,
  checkoutOrder,
  cancelOrder,
  updatePaymentMethod,
  getAllOrders,
  getOrderById,
} = require("../controllers/restaurant.controllers");

const { protect, authorize } = require("../middlewares/auth.middleware");

// =============================
// PUBLIC ROUTES (View restaurants & menu)
// =============================
// Get all restaurants - All roles can view
router.get("/restaurants", protect, getRestaurants);

// Get restaurant by ID - All roles can view
router.get("/restaurants/:id", protect, getRestaurantById);

// Get menu by restaurant - All roles can view
router.get("/menu/:restaurantId", protect, getMenuByRestaurantId);

// =============================
// PROTECTED ROUTES (Require authentication)
// =============================
// Create order - ADMIN, MANAGER, MEMBER can create
router.post("/orders", protect, authorize("ADMIN", "MANAGER", "MEMBER"), createOrder);

// Get all orders - ADMIN sees all, MANAGER/MEMBER see their country only
router.get("/orders", protect, authorize("ADMIN", "MANAGER", "MEMBER"), getAllOrders);

// Get order by ID
router.get("/orders/:orderId", protect, authorize("ADMIN", "MANAGER", "MEMBER"), getOrderById);

// =============================
// CHECKOUT ROUTES (ADMIN, MANAGER only - MEMBER cannot checkout)
// =============================
// Checkout/place order - ADMIN, MANAGER can checkout
router.post("/orders/checkout/:orderId", protect, authorize("ADMIN", "MANAGER"), checkoutOrder);

// Cancel order - ADMIN, MANAGER can cancel
router.delete("/orders/:orderId", protect, authorize("ADMIN", "MANAGER"), cancelOrder);

// =============================
// PAYMENT ROUTES (ADMIN only)
// =============================
// Update payment method - ADMIN only
router.put("/orders/payment/:orderId", protect, authorize("ADMIN"), updatePaymentMethod);

module.exports = router;
