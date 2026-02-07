import express from 'express';
import {
  createNotification,
  getAllNotifications,
  getMyNotifications,
  getNotification,
  markAsRead,
  updateNotification,
  deleteNotification,
} from '../controllers/notificationController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

// Protected routes
router.use(protect);

// All authenticated users can access these
router.get('/my-notifications', getMyNotifications);
router.get('/:id', getNotification);
router.put('/:id/read', markAsRead);

// Admin only routes
router.post('/', authorize('Admin'), createNotification);
router.get('/', authorize('Admin'), getAllNotifications);
router.put('/:id', authorize('Admin'), updateNotification);
router.delete('/:id', authorize('Admin'), deleteNotification);

export default router;
