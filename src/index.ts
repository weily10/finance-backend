import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import TransactionModel from './models/Transaction';
import authRoutes from './routes/auth'

dotenv.config();

const app = express();
const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use('/api/auth', authRoutes);


console.log('connecting to MongoDB')
mongoose.connect(process.env.MONGO_URI!)
  .then(() => console.log('✅ MongoDB connected'))
  .catch(err => console.error('❌ MongoDB error', err));


app.get("/", (req, res) => {
  res.send("API is running");
});

app.get('/api/transactions', async (req, res) => {
  try {
    const transactions = await TransactionModel.find();
    res.json(transactions);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch transactions' });
  }
});

app.post('/api/transactions', async (req, res) => {
  try {
    const newTransaction = new TransactionModel(req.body);
    await newTransaction.save();
    res.status(201).json(newTransaction);
  } catch (err) {
    res.status(400).json({ error: 'Invalid transaction data' });
  }
});

app.delete('/api/transactions/:id', async (req, res) => {
  try {
    const deleted = await TransactionModel.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ error: 'Transaction not found' });
    res.status(204).send();
  } catch (err) {
    res.status(400).json({ error: 'Failed to delete transaction' });
  }
});

app.listen(port, () => {
  console.log(`server running at http://localhost:${port}`);
});
