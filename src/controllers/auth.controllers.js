const User = require("../models/user.model");
const jwt = require("jsonwebtoken");

// 🔐 Generate JWT Token
const generateToken = (id, role, country) => {
  return jwt.sign(
    { id, role, country },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );
};

// =========================
// SIGNUP
// =========================
const signup = async (req, res) => {
  try {
    const { name, email, password, role, country } = req.body;

    if (!name || !email || !password || !country) {
      return res.status(400).json({
        success: false,
        message: "All fields are required (name, email, password, country)",
      });
    }

    // Validate role and country
    const validRoles = ["ADMIN", "MANAGER", "MEMBER"];
    const validCountries = ["India", "America"];

    if (role && !validRoles.includes(role)) {
      return res.status(400).json({
        success: false,
        message: "Invalid role. Must be ADMIN, MANAGER, or MEMBER",
      });
    }

    if (!validCountries.includes(country)) {
      return res.status(400).json({
        success: false,
        message: "Invalid country. Must be India or America",
      });
    }

    // Check if user already exists
    const userExists = await User.findOne({ email });

    if (userExists) {
      return res.status(400).json({
        success: false,
        message: "User already exists",
      });
    }

    // Create new user
    const user = await User.create({
      name,
      email,
      password,
      role: role || "MEMBER", // Default to MEMBER
      country,
    });

    res.status(201).json({
      success: true,
      message: "User registered successfully",
      token: generateToken(user._id, user.role, user.country),
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        country: user.country,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
};

// =========================
// LOGIN
// =========================
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required",
      });
    }

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid credentials",
      });
    }

    const isMatch = await user.matchPassword(password);

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid credentials",
      });
    }

    res.status(200).json({
      success: true,
      message: "Login successful",
      token: generateToken(user._id, user.role, user.country),
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        country: user.country,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
};

// =========================
// GET CURRENT USER
// =========================
const getCurrentUser = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    res.status(200).json({
      success: true,
      data: user,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
};

// =========================
// EXPORTS
// =========================
module.exports = {
  signup,
  login,
  getCurrentUser,
};
