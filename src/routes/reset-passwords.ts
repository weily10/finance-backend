import crypto from "node:crypto";
import bcrypt from "bcrypt";
import express from "express";
import dotenv from "dotenv";
import { sendEmail } from "../utils/sendMail";
import { User } from "../models/User";

dotenv.config();

const router = express.Router();
const sha256 = (s: string) =>
  crypto.createHash("sha256").update(s).digest("hex");

router.post("/forgot-password", async (req, res) => {
  const { email } = req.body;
  if (typeof email !== "string" || !email) {
    return res.status(400).json({ error: "Email is required" });
  }

  try {
    const user = await User.findOne({ email });
    if (user) {
      const token = crypto.randomBytes(32).toString("hex");
      user.resetTokenHash = sha256(token);
      user.resetTokenExpires = new Date(Date.now() + 15 * 60 * 1000);
      await user.save();

      await sendEmail(
        email,
        `${process.env.FRONTEND_URL}/reset-password?token=${token}`,
      );
    }
    // same reply whether or not the account exists
    return res.json({
      message: "If that account exists, a reset link has been sent",
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Server error" });
  }
});

router.post("/reset-password", async (req, res) => {
  const { token, newpass, confirmPass } = req.body;
  if (
    typeof token !== "string" ||
    typeof newpass !== "string" ||
    newpass.length < 8
  ) {
    console.log("aaa", typeof token, typeof newpass);

    return res
      .status(400)
      .json({ error: "Invalid request (password needs 8+ characters)" });
  }
  if (newpass !== confirmPass) {
    return res.status(400).json({ error: "Passwords do not match" });
  }

  try {
    const user = await User.findOne({
      resetTokenHash: sha256(token),
      resetTokenExpires: { $gt: new Date() },
    });
    if (!user)
      return res.status(400).json({ error: "Link is invalid or expired" });

    user.password = await bcrypt.hash(newpass, 10);
    user.resetTokenHash = undefined;
    user.resetTokenExpires = undefined;
    await user.save();
    return res.json({ message: "Password reset successfully" });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Server error" });
  }
});

export default router;
