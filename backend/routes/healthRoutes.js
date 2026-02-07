import express from 'express';
import {
  updateHealthMetrics,
  getHealthMetrics,
  getWorkoutPlanRecommendations,
  calculateCalorieBurn,
} from '../controllers/healthController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// All routes require authentication
router.use(protect);

router.route('/metrics')
  .get(getHealthMetrics)
  .put(updateHealthMetrics);

router.get('/recommendations', getWorkoutPlanRecommendations);
router.post('/calculate-calories', calculateCalorieBurn);

export default router;
