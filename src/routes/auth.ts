import express from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { User } from "../models/User";
import dotenv from "dotenv";
import { AuthRequest, authenticate } from "../middleware/authMiddleware";

dotenv.config();

const router = express.Router();

// Register
router.post("/register", async (req, res) => {
  const { email, password } = req.body;
  const existing = await User.findOne({ email });

  if (existing) return res.status(400).json({ error: "User already exists" });

  const hashed = await bcrypt.hash(password, 10);
  const user = new User({ email, password: hashed });
  await user.save();

  res.json({ message: "User registered" });
});

// Login
router.post("/login", async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email });

  if (!user)
    return res.status(400).json({ error: "Invalid email or password" });

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch)
    return res.status(400).json({ error: "Invalid email or password" });

  const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET!, {
    expiresIn: "1d",
  });
  res.json({ token });
});

router.get("/me", authenticate, async (req, res) => {
  const { userId } = req as AuthRequest;

  try {
    const user = await User.findById(userId).select("email");

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    res.json({ email: user.email });
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

router.post("/change-password", async (req, res) => {
  const { email, newpass, confirmPass } = req.body;
  const user = await User.findOne({ email });

  if (![email, newpass, confirmPass].every((v) => typeof v === "string" && v)) {
    return res.status(400).json({ error: "All fields are required" });
  }

  if (newpass.length < 8) {
    return res
      .status(400)
      .json({ error: "New password must be at least 8 characters" });
  }
  if (newpass !== confirmPass) {
    return res
      .status(400)
      .json({ error: "New password and confirm password do not match" });
  }

  try {
    const user = await User.findOne({ email });
    const isValid = user;
    if (!isValid) {
      return res.status(400).json({ error: "Invalid email" });
    }
    user.password = await bcrypt.hash(newpass, 10);
    await user.save();
    return res.json({ message: "Password changed successfully" });
  } catch (error) {
    console.error("Change password failed:", error);
    return res.status(500).json({ error: "Server error" });
  }
});

export default router;
