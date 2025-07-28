import mongoose, { Schema, Document } from 'mongoose';

interface Transaction extends Document {
    type: 'income' | 'dividend';
    price: number;
    stockprice: number;
    company: string;
    stockAmount: number;
}

let transactionSchema = new Schema<Transaction>({
    type: { type: String, enum: ['income', 'dividend'] },
    price: { type: Number },
    stockprice: { type: Number },
    company: { type: String },
    stockAmount: { type: Number }
})

export default mongoose.model<Transaction>('Transaction', transactionSchema);