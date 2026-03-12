const express = require("express");
const router = express.Router();

const { signup, login, getCurrentUser } = require("../controllers/auth.controllers");
const { protect } = require("../middlewares/auth.middleware");

router.post("/signup", signup);
router.post("/login", login);
router.get("/me", protect, getCurrentUser);

module.exports = router;
