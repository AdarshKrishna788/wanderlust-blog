
const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { body, validationResult } = require("express-validator");

const User = require("../models/User");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

// ===============================
// GENERATE JWT TOKEN
// ===============================
const createToken = (id) => {
  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is not configured.");
  }

  return jwt.sign(
    { id },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );
};

// ===============================
// PUBLIC USER DATA
// ===============================
const publicUser = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
});

// ===============================
// REGISTER VALIDATION
// ===============================
const registerValidation = [
  body("name")
    .exists()
    .withMessage("Name is required.")
    .bail()
    .isString()
    .withMessage("Name must be text.")
    .bail()
    .trim()
    .notEmpty()
    .withMessage("Name cannot be empty."),

  body("email")
    .exists()
    .withMessage("Email is required.")
    .bail()
    .isString()
    .withMessage("Email must be text.")
    .bail()
    .trim()
    .isEmail()
    .withMessage("Please enter a valid email.")
    .normalizeEmail(),

  body("password")
    .exists()
    .withMessage("Password is required.")
    .bail()
    .isString()
    .withMessage("Password must be text.")
    .bail()
    .isLength({ min: 8 })
    .withMessage("Password must contain at least 8 characters."),
];

// ===============================
// REGISTER
// ===============================
router.post(
  "/register",
  registerValidation,
  async (req, res) => {
    try {
      const errors = validationResult(req);

      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          message: errors.array()[0].msg,
          errors: errors.array(),
        });
      }

      const { name, email, password } = req.body;

      const normalizedEmail = email.trim().toLowerCase();

      // Check existing user
      const existingUser = await User.findOne({
        email: normalizedEmail,
      });

      if (existingUser) {
        return res.status(409).json({
          success: false,
          message: "Email already registered. Please login.",
        });
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(password, 12);

      // Create user
      const user = await User.create({
        name: name.trim(),
        email: normalizedEmail,
        password: hashedPassword,
        role: "user",
      });

      // Generate token
      const token = createToken(user._id);

      return res.status(201).json({
        success: true,
        message: "Registration successful.",
        token,
        user: publicUser(user),
      });

    } catch (error) {
      console.error("REGISTER ERROR:", error);

      // Duplicate email
      if (error.code === 11000) {
        return res.status(409).json({
          success: false,
          message: "Email already registered.",
        });
      }

      // MongoDB validation
      if (error.name === "ValidationError") {
        return res.status(400).json({
          success: false,
          message: Object.values(error.errors)
            .map((item) => item.message)
            .join(", "),
        });
      }

      return res.status(500).json({
        success: false,
        message: "Registration failed. Please try again.",
      });
    }
  }
);

// ===============================
// LOGIN
// ===============================
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body || {};

    if (
      typeof email !== "string" ||
      typeof password !== "string" ||
      !email.trim() ||
      !password
    ) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required.",
      });
    }

    const user = await User.findOne({
      email: email.trim().toLowerCase(),
    }).select("+password");

    if (
      !user ||
      !user.password ||
      !(await bcrypt.compare(password, user.password))
    ) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    const token = createToken(user._id);

    return res.status(200).json({
      success: true,
      message: "Login successful.",
      token,
      user: publicUser(user),
    });

  } catch (error) {
    console.error("LOGIN ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Login failed. Please try again.",
    });
  }
});

// ===============================
// GET LOGGED-IN USER
// ===============================
router.get("/me", protect, (req, res) => {
  return res.status(200).json({
    success: true,
    user: publicUser(req.user),
  });
});

module.exports = router;
