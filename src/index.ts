import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import dotenv from "dotenv";
import authRoutes from "./routes/auth";
import HoldingsRoutes from "./routes/holdings";
import resetPass from "./routes/reset-passwords";

dotenv.config();

const app = express();
const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use("/api/auth", authRoutes);
app.use("/api/transactions", HoldingsRoutes);
app.use("/api", resetPass);

console.log("connecting to MongoDB");
mongoose
  .connect(process.env.MONGODB_URI!)
  .then(() => console.log("✅ MongoDB connected"))
  .catch((err) => console.error("❌ MongoDB error", err));

app.get("/", (req, res) => {
  res.send("API is running");
});

app.listen(port, () => {
  console.log(`server running at http://localhost:${port}`);
});
