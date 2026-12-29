import TransactionModel from "../models/Transaction";
import express from "express";
import dotenv from "dotenv";
import { authenticate, AuthRequest } from "../middleware/authMiddleware";

dotenv.config();

const router = express.Router();

router.get("", authenticate, async (req: AuthRequest, res) => {
  try {
    const userId = req.userId;
    const transactions = await TransactionModel.find({ userId });
    res.json(transactions);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch transactions" });
  }
});

router.post("", authenticate, async (req: AuthRequest, res) => {
  try {
    const newTransaction = new TransactionModel({
      ...req.body,
      userId: req.userId,
    });
    await newTransaction.save();
    res.status(201).json(newTransaction);
  } catch (err) {
    res.status(400).json({ error: "Invalid transaction data" });
  }
});

router.put("/:id", authenticate, async (req: AuthRequest, res) => {
  try {
    const { type, company, price, stockprice, stockAmount } = req.body;
    const updated = await TransactionModel.findOneAndUpdate(
      { _id: req.params.id },
      { type, company, price, stockprice, stockAmount },
      { new: true, runValidators: true },
    );

    if (!updated) {
      return res.status(404).json({ error: "Transaction not found" });
    }

    res.json(updated);
  } catch (err) {
    res.status(400).json({ error: "Failed to update transaction" });
  }
});

router.delete("/:id", authenticate, async (req: AuthRequest, res) => {
  try {
    const transaction = await TransactionModel.findById(req.params.id);

    if (!transaction) {
      return res.status(404).json({ error: "Transaction not found" });
    }

    // Check if the transaction belongs to the authenticated user
    if (transaction.userId.toString() !== req.userId) {
      return res
        .status(403)
        .json({ error: "Unauthorized to delete this transaction" });
    }

    const deleted = await TransactionModel.findByIdAndDelete(req.params.id);
    res.status(204).send();
  } catch (err) {
    res.status(400).json({ error: "Failed to delete transaction" });
  }
});

export default router;
