const express = require("express");
const cors = require("cors");

const bookingRoutes = require("./routes/booking.routes");
const authRoutes = require("./routes/auth.routes");
const restaurantRoutes = require("./routes/restaurant.routes");
const { errorHandler, notFound } = require("./middlewares/error.middleware");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use("/auth", authRoutes);
app.use("/api/restaurants", restaurantRoutes);
app.use("/api/bookings", bookingRoutes);

// Health check
app.get("/health", (req, res) => {
  res.json({
    success: true,
    message: "Server running",
    timestamp: new Date().toISOString(),
  });
});

// Error Handling
app.use(notFound);
app.use(errorHandler);

// Print all registered routes
console.log("\n📋 Registered Routes:");
app._router.stack.forEach((middleware) => {
  if (middleware.route) {
    const methods = Object.keys(middleware.route.methods).map(m => m.toUpperCase()).join(", ");
    console.log(`  ${methods} ${middleware.route.path}`);
  } else if (middleware.name === "router" && middleware.handle.stack) {
    const basePath = middleware.regexp.source
      .replace("^\\/", "/")
      .replace("(\\/?)", "")
      .replace("(\\?)", "")
      .replace("\\/", "/")
      .replace("(", "")
      .replace(")", "");
    middleware.handle.stack.forEach((handler) => {
      if (handler.route) {
        const methods = Object.keys(handler.route.methods).map(m => m.toUpperCase()).join(", ");
        console.log(`  ${methods} ${basePath}${handler.route.path}`);
      }
    });
  }
});
console.log("\n");

module.exports = app;
