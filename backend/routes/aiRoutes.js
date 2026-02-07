import express from 'express';
import { generateWorkoutPlan } from '../controllers/aiController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// All routes require authentication
router.use(protect);

router.post('/generate-workout-plan', generateWorkoutPlan);

export default router;
