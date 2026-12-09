
const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { body, validationResult } = require("express-validator");

const User = require("../models/User");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

const createToken = (id) => {
  return jwt.sign(
    { id },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );
};

const publicUser = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
});

// REGISTER
router.post(
  "/register",
  [
    body("name").trim().notEmpty().withMessage("Name is required."),
    body("email").isEmail().withMessage("Enter a valid email."),
    body("password")
      .isLength({ min: 8 })
      .withMessage("Password must contain at least 8 characters."),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);

      if (!errors.isEmpty()) {
        return res.status(400).json({
          message: "Please check your registration details.",
          errors: errors.array(),
        });
      }

      const { name, email, password } = req.body;
      const normalizedEmail = email.trim().toLowerCase();

      const existingUser = await User.findOne({
        email: normalizedEmail,
      });

      if (existingUser) {
        return res.status(409).json({
          message: "Email already registered.",
        });
      }

      const hashedPassword = await bcrypt.hash(password, 12);

      // Never accept a role from the registration form.
      const user = await User.create({
        name: name.trim(),
        email: normalizedEmail,
        password: hashedPassword,
        role: "user",
      });

      return res.status(201).json({
        message: "Registration successful.",
        user: publicUser(user),
        token: createToken(user._id),
      });
    } catch (error) {
      console.error("Registration error:", error);

      return res.status(500).json({
        message: "Registration failed.",
      });
    }
  }
);

// LOGIN
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: "Email and password are required.",
      });
    }

    const user = await User.findOne({
      email: email.trim().toLowerCase(),
    }).select("+password");

    if (
      !user ||
      !(await bcrypt.compare(password, user.password))
    ) {
      return res.status(401).json({
        message: "Invalid email or password.",
      });
    }

    return res.status(200).json({
      message: "Login successful.",
      user: publicUser(user),
      token: createToken(user._id),
    });
  } catch (error) {
    console.error("Login error:", error);

    return res.status(500).json({
      message: "Login failed.",
    });
  }
});

// GET LOGGED-IN USER
router.get("/me", protect, (req, res) => {
  return res.status(200).json({
    user: publicUser(req.user),
  });
});

module.exports = router;
