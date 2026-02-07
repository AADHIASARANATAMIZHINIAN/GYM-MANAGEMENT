import express from 'express';
import {
  createWorkoutPlan,
  getAllWorkoutPlans,
  getMyWorkoutPlans,
  getWorkoutPlan,
  updateWorkoutPlan,
  deleteWorkoutPlan,
  logWorkoutProgress,
  getWorkoutStats,
  activateWorkoutPlan,
  pauseWorkoutPlan,
  getWorkoutTimeline,
} from '../controllers/workoutController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

// Protected routes
router.use(protect);

// Member routes
router.get('/my-plans', getMyWorkoutPlans);
router.post('/:id/progress', logWorkoutProgress);
router.post('/:id/activate', activateWorkoutPlan);
router.post('/:id/pause', pauseWorkoutPlan);
router.get('/:id/timeline', getWorkoutTimeline);
router.get('/stats/:userId?', getWorkoutStats);

// Admin/Trainer routes
router.post('/', authorize('Admin', 'Trainer'), createWorkoutPlan);
router.get('/', getAllWorkoutPlans);
router.get('/:id', getWorkoutPlan);
router.put('/:id', authorize('Admin', 'Trainer'), updateWorkoutPlan);
router.delete('/:id', authorize('Admin', 'Trainer'), deleteWorkoutPlan);

export default router;
