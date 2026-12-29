import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  resetTokenHash: { type: String },
  resetTokenExpires: { type: Date },
});

export const User = mongoose.model("User", userSchema);
