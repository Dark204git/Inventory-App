import express from 'express';
import {
  createReceipt,
  getReceipts,
  getReceiptById,
  clearDue,
  processReturn,
  exportSalesData,
} from '../controllers/receiptController.js';

const router = express.Router();

// NOTE: /export must be declared before /:id to avoid Express treating
// "export" as an :id param.
router.get('/export', exportSalesData);

router.route('/').get(getReceipts).post(createReceipt);
router.route('/:id').get(getReceiptById);
router.put('/:id/clear-due', clearDue);
router.put('/:id/return', processReturn);

export default router;
