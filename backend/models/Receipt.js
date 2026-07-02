import mongoose from 'mongoose';

const receiptItemSchema = new mongoose.Schema(
  {
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true,
    },
    name: { type: String, required: true },
    code: { type: String, required: true },
    quantity: { type: Number, required: true, min: 1 },
    price: { type: Number, required: true, min: 0 },
    returnedQuantity: { type: Number, default: 0, min: 0 },
  },
  { _id: false }
);

const receiptSchema = new mongoose.Schema(
  {
    invoiceNumber: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    customerName: { type: String, required: true, trim: true },
    customerMobile: { type: String, required: true, trim: true },
    customerAddress: { type: String, trim: true, default: '' },
    items: {
      type: [receiptItemSchema],
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length > 0,
        message: 'A receipt must contain at least one item',
      },
    },
    subTotal: { type: Number, required: true, min: 0 },
    discount: { type: Number, default: 0, min: 0 },
    grandTotal: { type: Number, required: true, min: 0 },
    amountPaid: { type: Number, required: true, min: 0, default: 0 },
    dueAmount: { type: Number, required: true, min: 0, default: 0 },
    paymentStatus: {
      type: String,
      enum: ['Paid', 'Partially Paid'],
      default: 'Partially Paid',
    },
    paymentMethod: {
      type: String,
      enum: ['Cash', 'UPI', 'Online'],
      default: 'Cash',
    },
    transactionNumber: { type: String, default: '', trim: true },
    ownerSignature: { type: String, default: '' }, // Base64 data URI
  },
  { timestamps: true }
);

receiptSchema.index({ customerName: 'text', invoiceNumber: 'text', customerMobile: 'text' });

const Receipt = mongoose.model('Receipt', receiptSchema);

export default Receipt;
