import mongoose from 'mongoose';
import Receipt from '../models/Receipt.js';
import Product from '../models/Product.js';
import asyncHandler from '../utils/asyncHandler.js';
import ApiError from '../utils/ApiError.js';

const round2 = (n) => Math.round((n + Number.EPSILON) * 100) / 100;

// ---------------------------------------------------------------------------
// @desc    Create a receipt (POS checkout). Decrements stock atomically.
//          Rolls back completely if ANY item oversells its available stock.
// @route   POST /api/receipts
// ---------------------------------------------------------------------------
export const createReceipt = asyncHandler(async (req, res) => {
  const {
    invoiceNumber,
    customerName,
    customerMobile,
    customerAddress,
    items,
    discount = 0,
    amountPaid = 0,
    paymentMethod = 'Cash',
    transactionNumber = '',
    ownerSignature = '',
  } = req.body;

  if (!invoiceNumber || !customerName || !customerMobile) {
    throw new ApiError(400, 'invoiceNumber, customerName and customerMobile are required');
  }
  if (!Array.isArray(items) || items.length === 0) {
    throw new ApiError(400, 'At least one item is required to create a receipt');
  }

  const dupInvoice = await Receipt.findOne({ invoiceNumber });
  if (dupInvoice) throw new ApiError(409, `Invoice number '${invoiceNumber}' already exists`);

  // Mongo transactions require a replica set (default on Atlas). Using a
  // session here guarantees stock decrements and receipt creation succeed
  // or fail together -- no partial oversell can ever be persisted.
  const session = await mongoose.startSession();

  try {
    let subTotal = 0;
    const preparedItems = [];

    await session.withTransaction(async () => {
      for (const line of items) {
        const { productId, quantity } = line;
        if (!productId || !quantity || quantity <= 0) {
          throw new ApiError(400, 'Each item requires a valid productId and quantity > 0');
        }

        const product = await Product.findById(productId).session(session);
        if (!product) {
          throw new ApiError(404, `Product not found: ${productId}`);
        }
        if (product.stockQuantity < quantity) {
          throw new ApiError(
            400,
            `Insufficient stock for '${product.name}'. Available: ${product.stockQuantity}, Requested: ${quantity}`
          );
        }

        // Decrement stock
        product.stockQuantity -= quantity;
        await product.save({ session });

        const lineTotal = product.price * quantity;
        subTotal += lineTotal;

        preparedItems.push({
          productId: product._id,
          name: product.name,
          code: product.code,
          quantity,
          price: product.price,
          returnedQuantity: 0,
        });
      }

      subTotal = round2(subTotal);
      const discountAmount = round2(Number(discount) || 0);
      const grandTotal = round2(Math.max(subTotal - discountAmount, 0));
      const paid = round2(Number(amountPaid) || 0);
      const due = round2(Math.max(grandTotal - paid, 0));
      const paymentStatus = due <= 0 ? 'Paid' : 'Partially Paid';

      const [createdReceipt] = await Receipt.create(
        [
          {
            invoiceNumber,
            customerName,
            customerMobile,
            customerAddress,
            items: preparedItems,
            subTotal,
            discount: discountAmount,
            grandTotal,
            amountPaid: paid,
            dueAmount: due,
            paymentStatus,
            paymentMethod,
            transactionNumber,
            ownerSignature,
          },
        ],
        { session }
      );

      res.status(201).json({ success: true, data: createdReceipt });
    });
  } finally {
    session.endSession();
  }
});

// ---------------------------------------------------------------------------
// @desc    Get all receipts (supports ?search=&status=)
// @route   GET /api/receipts
// ---------------------------------------------------------------------------
export const getReceipts = asyncHandler(async (req, res) => {
  const { search, status } = req.query;
  const query = {};

  if (search) {
    query.$or = [
      { invoiceNumber: { $regex: search, $options: 'i' } },
      { customerName: { $regex: search, $options: 'i' } },
      { customerMobile: { $regex: search, $options: 'i' } },
    ];
  }
  if (status && status !== 'All') {
    query.paymentStatus = status;
  }

  const receipts = await Receipt.find(query).sort({ createdAt: -1 });
  res.status(200).json({ success: true, count: receipts.length, data: receipts });
});

// @desc    Get single receipt
// @route   GET /api/receipts/:id
export const getReceiptById = asyncHandler(async (req, res) => {
  const receipt = await Receipt.findById(req.params.id);
  if (!receipt) throw new ApiError(404, 'Receipt not found');
  res.status(200).json({ success: true, data: receipt });
});

// ---------------------------------------------------------------------------
// @desc    Add a payment towards a Partially Paid receipt's due amount.
//          Auto-flips status to 'Paid' once dueAmount reaches 0.
// @route   PUT /api/receipts/:id/clear-due
// ---------------------------------------------------------------------------
export const clearDue = asyncHandler(async (req, res) => {
  const { amount } = req.body;
  const paymentAmount = round2(Number(amount));

  if (!paymentAmount || paymentAmount <= 0) {
    throw new ApiError(400, 'A positive payment amount is required');
  }

  const receipt = await Receipt.findById(req.params.id);
  if (!receipt) throw new ApiError(404, 'Receipt not found');

  if (receipt.paymentStatus === 'Paid') {
    throw new ApiError(400, 'This receipt is already fully paid');
  }
  if (paymentAmount > receipt.dueAmount) {
    throw new ApiError(
      400,
      `Payment (${paymentAmount}) exceeds due amount (${receipt.dueAmount})`
    );
  }

  receipt.amountPaid = round2(receipt.amountPaid + paymentAmount);
  receipt.dueAmount = round2(receipt.dueAmount - paymentAmount);
  receipt.paymentStatus = receipt.dueAmount <= 0 ? 'Paid' : 'Partially Paid';

  const updated = await receipt.save();
  res.status(200).json({ success: true, data: updated });
});

// ---------------------------------------------------------------------------
// @desc    Process a line-item return. Restocks inventory, calculates the
//          refund, and re-derives receipt totals (subTotal/grandTotal/due).
// @route   PUT /api/receipts/:id/return
// body: { returns: [{ productId, quantity }] }
// ---------------------------------------------------------------------------
export const processReturn = asyncHandler(async (req, res) => {
  const { returns } = req.body;
  if (!Array.isArray(returns) || returns.length === 0) {
    throw new ApiError(400, 'returns array with at least one item is required');
  }

  const session = await mongoose.startSession();
  let refundTotal = 0;

  try {
    let updatedReceipt;

    await session.withTransaction(async () => {
      const receipt = await Receipt.findById(req.params.id).session(session);
      if (!receipt) throw new ApiError(404, 'Receipt not found');

      for (const ret of returns) {
        const { productId, quantity } = ret;
        if (!productId || !quantity || quantity <= 0) {
          throw new ApiError(400, 'Each return requires a valid productId and quantity > 0');
        }

        const item = receipt.items.find((i) => i.productId.toString() === productId.toString());
        if (!item) throw new ApiError(404, `Item ${productId} not found on this receipt`);

        const remainingReturnable = item.quantity - item.returnedQuantity;
        if (quantity > remainingReturnable) {
          throw new ApiError(
            400,
            `Cannot return ${quantity} of '${item.name}'. Only ${remainingReturnable} eligible for return`
          );
        }

        // Restock inventory
        const product = await Product.findById(productId).session(session);
        if (product) {
          product.stockQuantity += quantity;
          await product.save({ session });
        }

        item.returnedQuantity += quantity;
        refundTotal += quantity * item.price;
      }

      refundTotal = round2(refundTotal);

      // Recalculate totals: subtract returned-item value from subTotal/grandTotal
      const netItemsValue = receipt.items.reduce(
        (sum, i) => sum + (i.quantity - i.returnedQuantity) * i.price,
        0
      );
      receipt.subTotal = round2(netItemsValue);
      receipt.grandTotal = round2(Math.max(receipt.subTotal - receipt.discount, 0));

      // If the refund exceeds what's still owed, the excess reduces amountPaid;
      // otherwise it reduces the outstanding due amount.
      if (receipt.grandTotal >= receipt.amountPaid) {
        receipt.dueAmount = round2(receipt.grandTotal - receipt.amountPaid);
      } else {
        receipt.amountPaid = receipt.grandTotal;
        receipt.dueAmount = 0;
      }
      receipt.paymentStatus = receipt.dueAmount <= 0 ? 'Paid' : 'Partially Paid';

      updatedReceipt = await receipt.save({ session });
    });

    res.status(200).json({
      success: true,
      data: updatedReceipt,
      refund: { amount: refundTotal },
    });
  } finally {
    session.endSession();
  }
});

// ---------------------------------------------------------------------------
// @desc    Sales/ledger export filtered by range: day | week | month | custom
// @route   GET /api/receipts/export?range=day|week|month&from=&to=
// ---------------------------------------------------------------------------
export const exportSalesData = asyncHandler(async (req, res) => {
  const { range, from, to } = req.query;
  const now = new Date();
  let startDate;
  let endDate = new Date(now.setHours(23, 59, 59, 999));

  if (from && to) {
    startDate = new Date(from);
    endDate = new Date(new Date(to).setHours(23, 59, 59, 999));
  } else {
    startDate = new Date();
    switch (range) {
      case 'week':
        startDate.setDate(startDate.getDate() - 7);
        break;
      case 'month':
        startDate.setMonth(startDate.getMonth() - 1);
        break;
      case 'day':
      default:
        startDate.setHours(0, 0, 0, 0);
        break;
    }
  }

  const receipts = await Receipt.find({
    createdAt: { $gte: startDate, $lte: endDate },
  }).sort({ createdAt: -1 });

  const summary = receipts.reduce(
    (acc, r) => {
      acc.totalSales += r.grandTotal;
      acc.totalCollected += r.amountPaid;
      acc.totalDue += r.dueAmount;
      return acc;
    },
    { totalSales: 0, totalCollected: 0, totalDue: 0 }
  );

  res.status(200).json({
    success: true,
    range: range || 'custom',
    from: startDate,
    to: endDate,
    count: receipts.length,
    summary,
    data: receipts,
  });
});
