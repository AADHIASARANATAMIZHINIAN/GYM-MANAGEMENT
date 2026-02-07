import express from 'express';
import {
  createTrainingSession,
  getAllTrainingSessions,
  getUpcomingSessions,
  bookTrainingSession,
  cancelBooking,
  getMyBookings,
  updateTrainingSession,
  deleteTrainingSession,
  markAttendance,
} from '../controllers/trainingController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

// Protected routes
router.use(protect);

// Member routes
router.get('/upcoming', getUpcomingSessions);
router.get('/my-bookings', getMyBookings);
router.post('/:id/book', bookTrainingSession);
router.put('/:id/cancel', cancelBooking);

// Admin/Trainer routes
router.post('/', authorize('Admin', 'Trainer'), createTrainingSession);
router.get('/', getAllTrainingSessions);
router.put('/:id', authorize('Admin', 'Trainer'), updateTrainingSession);
router.delete('/:id', authorize('Admin'), deleteTrainingSession);
router.put('/:id/attendance', authorize('Admin', 'Trainer'), markAttendance);

export default router;
