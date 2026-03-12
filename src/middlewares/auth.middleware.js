const jwt = require("jsonwebtoken");
const User = require("../models/user.model");

// =============================
// JWT VERIFICATION MIDDLEWARE
// =============================
const protect = async (req, res, next) => {
  let token;

  // Check for token in Authorization header
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith("Bearer")
  ) {
    token = req.headers.authorization.split(" ")[1];
  }

  if (!token) {
    return res.status(401).json({
      success: false,
      message: "Not authorized, no token provided",
    });
  }

  try {
    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Get user from token
    const user = await User.findById(decoded.id);

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Not authorized, user not found",
      });
    }

    // Attach user to request object
    req.user = {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      country: user.country,
    };

    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Not authorized, token invalid",
    });
  }
};

// =============================
// ROLE AUTHORIZATION MIDDLEWARE
// =============================
const authorize = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Not authorized, no user found",
      });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Role '${req.user.role}' is not authorized to access this route`,
      });
    }

    next();
  };
};

// =============================
// COUNTRY FILTER MIDDLEWARE
// =============================
const filterByCountry = async (req, res, next) => {
  // Admin can see all data, no filtering needed
  if (req.user.role === "ADMIN") {
    req.countryFilter = {};
    return next();
  }

  // Managers and Members can only see data from their country
  req.countryFilter = { country: req.user.country };

  next();
};

module.exports = {
  protect,
  authorize,
  filterByCountry,
};
