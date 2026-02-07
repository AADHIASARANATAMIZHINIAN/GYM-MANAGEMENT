import express from 'express';
import {
  createBill,
  getAllBills,
  getMyBills,
  getBill,
  updateBill,
  deleteBill,
  getBillStats,
} from '../controllers/billController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

// Protected routes
router.use(protect);

// Member routes
router.get('/my-bills', getMyBills);

// Admin only routes
router.post('/', authorize('Admin'), createBill);
router.get('/stats', authorize('Admin'), getBillStats);
router.get('/', authorize('Admin'), getAllBills);
router.put('/:id', authorize('Admin'), updateBill);
router.delete('/:id', authorize('Admin'), deleteBill);

// Both admin and member can view single bill (with authorization check in controller)
router.get('/:id', getBill);

export default router;
