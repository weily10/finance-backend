import mongoose, { Schema, Document } from 'mongoose';

interface Transaction extends Document {
    type: 'income' | 'dividend';
    amount: number;
    stockprice: number,
    company: string;
}

let transactionSchema = new Schema<Transaction>({
    type: { type: String, enum: ['income', 'dividend'] },
    amount: { type: Number},
    stockprice: { type: Number },
    company: { type: String },
})

export default mongoose.model<Transaction>('Transaction', transactionSchema);