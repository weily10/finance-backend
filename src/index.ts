import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import TransactionModel from './models/Transaction';
import authRoutes from './routes/auth'
import { authenticate, AuthRequest } from './middleware/authMiddleware';

dotenv.config();

const app = express();
const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(authRoutes);


console.log('connecting to MongoDB')
mongoose.connect(process.env.MONGODB_URI!)
  .then(() => console.log('✅ MongoDB connected'))
  .catch(err => console.error('❌ MongoDB error', err));


app.get("/", (req, res) => {
  res.send("API is running");
});

app.get('/api/transactions', authenticate, async (req: AuthRequest, res) => {
  try {
    const userId = req.userId;
    const transactions = await TransactionModel.find({ userId });
    res.json(transactions);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch transactions' });
  }
});

app.post('/api/transactions', authenticate, async (req: AuthRequest, res) => {
  try {
    const newTransaction = new TransactionModel({
      ...req.body,
      userId: req.userId,
    });
    await newTransaction.save();
    res.status(201).json(newTransaction);
  } catch (err) {
    res.status(400).json({ error: 'Invalid transaction data' });
  }
});

app.delete('/api/transactions/:id', authenticate, async (req: AuthRequest, res) => {
  try {
    const transaction = await TransactionModel.findById(req.params.id);

    if (!transaction) {
      return res.status(404).json({ error: 'Transaction not found' });
    }

    // Check if the transaction belongs to the authenticated user
    if (transaction.userId.toString() !== req.userId) {
      return res.status(403).json({ error: 'Unauthorized to delete this transaction' });
    }

    const deleted = await TransactionModel.findByIdAndDelete(req.params.id);
     res.status(204).send();
  } catch (err) {
    res.status(400).json({ error: 'Failed to delete transaction' });
  }
});

app.listen(port, () => {
  console.log(`server running at http://localhost:${port}`);
});
