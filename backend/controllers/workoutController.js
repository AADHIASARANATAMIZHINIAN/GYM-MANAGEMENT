import WorkoutPlan from '../models/WorkoutPlan.js';
import Notification from '../models/Notification.js';

// @desc    Create workout plan
// @route   POST /api/workouts
// @access  Private/Admin/Trainer
export const createWorkoutPlan = async (req, res) => {
  try {
    const plan = await WorkoutPlan.create({
      ...req.body,
      createdBy: req.user._id,
    });

    await plan.populate('assignedTo', 'name email');
    await plan.populate('trainer', 'name email');

    console.log(`[WORKOUT] Created plan "${plan.title}" for ${plan.assignedTo.name} by ${req.user.email}`);

    res.status(201).json({
      success: true,
      message: 'Workout plan created successfully',
      data: plan,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Get all workout plans
// @route   GET /api/workouts
// @access  Private/Admin/Trainer
export const getAllWorkoutPlans = async (req, res) => {
  try {
    const { category, difficulty, status, assignedTo } = req.query;

    let query = {};

    if (category) query.category = category;
    if (difficulty) query.difficulty = difficulty;
    if (status) query.status = status;
    if (assignedTo) query.assignedTo = assignedTo;

    const plans = await WorkoutPlan.find(query)
      .populate('assignedTo', 'name email phone')
      .populate('trainer', 'name email')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: plans.length,
      data: plans,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Get my workout plans
// @route   GET /api/workouts/my-plans
// @access  Private/Member
export const getMyWorkoutPlans = async (req, res) => {
  try {
    const plans = await WorkoutPlan.find({ assignedTo: req.user._id })
      .populate('trainer', 'name email trainerInfo')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: plans.length,
      data: plans,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Get single workout plan
// @route   GET /api/workouts/:id
// @access  Private
export const getWorkoutPlan = async (req, res) => {
  try {
    const plan = await WorkoutPlan.findById(req.params.id)
      .populate('assignedTo', 'name email phone')
      .populate('trainer', 'name email trainerInfo');

    if (!plan) {
      return res.status(404).json({
        success: false,
        message: 'Workout plan not found',
      });
    }

    // Members can only view their own plans
    if (req.user.role === 'Member' && plan.assignedTo._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view this plan',
      });
    }

    res.status(200).json({
      success: true,
      data: plan,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Update workout plan
// @route   PUT /api/workouts/:id
// @access  Private/Admin/Trainer
export const updateWorkoutPlan = async (req, res) => {
  try {
    const plan = await WorkoutPlan.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    )
      .populate('assignedTo', 'name email')
      .populate('trainer', 'name email');

    if (!plan) {
      return res.status(404).json({
        success: false,
        message: 'Workout plan not found',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Workout plan updated successfully',
      data: plan,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Delete workout plan
// @route   DELETE /api/workouts/:id
// @access  Private/Admin/Trainer
export const deleteWorkoutPlan = async (req, res) => {
  try {
    const plan = await WorkoutPlan.findByIdAndDelete(req.params.id);

    if (!plan) {
      return res.status(404).json({
        success: false,
        message: 'Workout plan not found',
      });
    }

    console.log(`[WORKOUT] Deleted plan "${plan.title}" by ${req.user.email}`);

    res.status(200).json({
      success: true,
      message: 'Workout plan deleted successfully',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Log workout progress
// @route   POST /api/workouts/:id/progress
// @access  Private/Member
export const logWorkoutProgress = async (req, res) => {
  try {
    const plan = await WorkoutPlan.findById(req.params.id);

    if (!plan) {
      return res.status(404).json({
        success: false,
        message: 'Workout plan not found',
      });
    }

    // Check if user is authorized
    if (plan.assignedTo.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this plan',
      });
    }

    // Use the updateProgress method for real-time tracking
    await plan.updateProgress(req.body);

    console.log(`[WORKOUT] Progress logged for plan "${plan.title}" by ${req.user.email}`);

    // Get timeline info
    const timeline = plan.getTimelineInfo();

    // Create encouragement notification based on progress
    let notificationMessage = `Great work! You completed Day ${timeline.currentDay}, Week ${timeline.currentWeek}. `;
    
    if (timeline.streakDays >= 7) {
      notificationMessage += `Amazing ${timeline.streakDays}-day streak! 🔥🔥🔥`;
    } else if (timeline.streakDays >= 3) {
      notificationMessage += `Keep going! ${timeline.streakDays} days in a row! 💪`;
    } else {
      notificationMessage += `You're doing great! Keep it up! 🌟`;
    }

    await Notification.create({
      title: '✅ Workout Completed!',
      message: notificationMessage,
      type: 'General',
      priority: 'Low',
      targetAudience: 'Specific',
      specificUsers: [req.user._id],
    });

    // Create next workout reminder (only if not completed)
    if (plan.status === 'Active') {
      const nextWorkoutDate = new Date();
      nextWorkoutDate.setDate(nextWorkoutDate.getDate() + 1);
      nextWorkoutDate.setHours(7, 0, 0, 0);

      await Notification.create({
        title: '📅 Next Workout Scheduled',
        message: `Tomorrow's workout: Week ${timeline.currentWeek}, Day ${timeline.currentDay + 1}. Rest well tonight!`,
        type: 'Schedule Update',
        priority: 'Medium',
        targetAudience: 'Specific',
        specificUsers: [req.user._id],
        scheduledFor: nextWorkoutDate,
      });
    }

    res.status(200).json({
      success: true,
      message: 'Progress logged successfully',
      data: plan,
      timeline,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Get workout statistics
// @route   GET /api/workouts/stats/:userId
// @access  Private
export const getWorkoutStats = async (req, res) => {
  try {
    const userId = req.params.userId || req.user._id;

    const plans = await WorkoutPlan.find({ assignedTo: userId });

    const stats = {
      totalPlans: plans.length,
      activePlans: plans.filter(p => p.status === 'Active').length,
      completedPlans: plans.filter(p => p.status === 'Completed').length,
      totalWorkouts: plans.reduce((sum, p) => sum + p.progress.length, 0),
      averageProgress: plans.reduce((sum, p) => sum + (p.progressPercentage || 0), 0) / plans.length || 0,
    };

    res.status(200).json({
      success: true,
      data: stats,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Activate workout plan
// @route   POST /api/workouts/:id/activate
// @access  Private/Member
export const activateWorkoutPlan = async (req, res) => {
  try {
    const plan = await WorkoutPlan.findById(req.params.id);

    if (!plan) {
      return res.status(404).json({
        success: false,
        message: 'Workout plan not found',
      });
    }

    // Check if user is authorized
    if (plan.assignedTo.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to activate this plan',
      });
    }

    await plan.activate();

    // Create activation notification
    await Notification.create({
      title: '🎯 Workout Plan Activated!',
      message: `Your ${plan.title} plan is now active! Start your fitness journey with Week 1, Day 1. Stay consistent! 💪`,
      type: 'Schedule Update',
      priority: 'High',
      targetAudience: 'Specific',
      specificUsers: [req.user._id],
    });

    // Create daily workout reminders for the next 7 days
    for (let i = 1; i <= 7; i++) {
      const reminderDate = new Date();
      reminderDate.setDate(reminderDate.getDate() + i);
      reminderDate.setHours(7, 0, 0, 0); // 7 AM reminder

      await Notification.create({
        title: '⏰ Daily Workout Reminder',
        message: `Time to crush your workout! Don't break the streak 🔥 Current streak: ${plan.streakDays} days`,
        type: 'Alert',
        priority: 'Medium',
        targetAudience: 'Specific',
        specificUsers: [req.user._id],
        scheduledFor: reminderDate,
      });
    }

    console.log(`[WORKOUT] Plan "${plan.title}" activated by ${req.user.email}`);

    res.status(200).json({
      success: true,
      message: 'Workout plan activated successfully',
      data: plan,
      timeline: plan.getTimelineInfo(),
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Pause workout plan
// @route   POST /api/workouts/:id/pause
// @access  Private/Member
export const pauseWorkoutPlan = async (req, res) => {
  try {
    const plan = await WorkoutPlan.findById(req.params.id);

    if (!plan) {
      return res.status(404).json({
        success: false,
        message: 'Workout plan not found',
      });
    }

    // Check if user is authorized
    if (plan.assignedTo.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to pause this plan',
      });
    }

    plan.status = 'Paused';
    await plan.save();

    console.log(`[WORKOUT] Plan "${plan.title}" paused by ${req.user.email}`);

    res.status(200).json({
      success: true,
      message: 'Workout plan paused successfully',
      data: plan,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Get workout timeline
// @route   GET /api/workouts/:id/timeline
// @access  Private
export const getWorkoutTimeline = async (req, res) => {
  try {
    const plan = await WorkoutPlan.findById(req.params.id);

    if (!plan) {
      return res.status(404).json({
        success: false,
        message: 'Workout plan not found',
      });
    }

    // Check if user is authorized
    if (plan.assignedTo.toString() !== req.user._id.toString() && 
        req.user.role !== 'Admin' && 
        req.user.role !== 'Trainer') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view this plan',
      });
    }

    const timeline = plan.getTimelineInfo();

    res.status(200).json({
      success: true,
      data: {
        plan: {
          title: plan.title,
          status: plan.status,
          startDate: plan.startDate,
          endDate: plan.endDate,
          activatedAt: plan.activatedAt,
        },
        timeline,
        recentProgress: plan.progress.slice(-10).reverse(),
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

