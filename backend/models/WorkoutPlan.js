import mongoose from 'mongoose';

const exerciseSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  sets: {
    type: Number,
    default: 3,
  },
  reps: {
    type: String, // e.g., "10-12" or "15"
    default: '10',
  },
  duration: {
    type: Number, // in seconds for cardio
  },
  restTime: {
    type: Number, // in seconds
    default: 60,
  },
  notes: {
    type: String,
  },
  videoUrl: {
    type: String,
  },
});

const workoutPlanSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Please provide workout plan title'],
      trim: true,
    },
    description: {
      type: String,
      trim: true,
    },
    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    trainer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    category: {
      type: String,
      enum: ['Strength', 'Cardio', 'Flexibility', 'Weight Loss', 'Muscle Gain', 'Endurance', 'General Fitness'],
      required: true,
    },
    difficulty: {
      type: String,
      enum: ['Beginner', 'Intermediate', 'Advanced'],
      default: 'Beginner',
    },
    duration: {
      type: Number, // total duration in weeks
      required: true,
    },
    daysPerWeek: {
      type: Number,
      default: 3,
      min: 1,
      max: 7,
    },
    schedule: [{
      day: {
        type: String, // e.g., "Monday", "Day 1"
        required: true,
      },
      focus: {
        type: String, // e.g., "Upper Body", "Cardio"
      },
      exercises: [exerciseSchema],
    }],
    goals: {
      type: String,
    },
    dietPlan: {
      type: String,
    },
    startDate: {
      type: Date,
      default: Date.now,
    },
    endDate: {
      type: Date,
    },
    status: {
      type: String,
      enum: ['Active', 'Completed', 'Paused', 'Cancelled'],
      default: 'Active',
    },
    activatedAt: {
      type: Date,
    },
    currentWeek: {
      type: Number,
      default: 1,
    },
    currentDay: {
      type: Number,
      default: 1,
    },
    lastWorkoutDate: {
      type: Date,
    },
    totalWorkoutsCompleted: {
      type: Number,
      default: 0,
    },
    streakDays: {
      type: Number,
      default: 0,
    },
    totalCaloriesBurned: {
      type: Number,
      default: 0,
    },
    averageRating: {
      type: Number,
      default: 0,
    },
    progress: [{
      date: {
        type: Date,
        default: Date.now,
      },
      dayCompleted: {
        type: String,
      },
      exercises: [{
        name: String,
        completed: Boolean,
        actualSets: Number,
        actualReps: String,
        weight: Number,
        notes: String,
      }],
      caloriesBurned: {
        type: Number,
        default: 0,
      },
      duration: {
        type: Number, // in minutes
      },
      notes: String,
      rating: {
        type: Number,
        min: 1,
        max: 5,
      },
    }],
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  {
    timestamps: true,
  }
);

// Calculate progress percentage
workoutPlanSchema.virtual('progressPercentage').get(function() {
  if (!this.schedule || this.schedule.length === 0) return 0;
  
  const totalDays = this.schedule.length * (this.duration / 4); // Assuming 4 weeks per month
  const completedDays = this.progress.length;
  
  return Math.min(100, Math.round((completedDays / totalDays) * 100));
});

// Method to activate workout plan
workoutPlanSchema.methods.activate = function() {
  this.status = 'Active';
  this.activatedAt = new Date();
  this.currentWeek = 1;
  this.currentDay = 1;
  return this.save();
};

// Method to update real-time progress
workoutPlanSchema.methods.updateProgress = function(progressData) {
  this.totalWorkoutsCompleted += 1;
  this.lastWorkoutDate = new Date();
  
  // Calculate streak
  if (this.lastWorkoutDate) {
    const daysDiff = Math.floor((new Date() - this.lastWorkoutDate) / (1000 * 60 * 60 * 24));
    if (daysDiff <= 1) {
      this.streakDays += 1;
    } else {
      this.streakDays = 1;
    }
  }
  
  // Add calories burned
  if (progressData.caloriesBurned) {
    this.totalCaloriesBurned += progressData.caloriesBurned;
  }
  
  // Update average rating
  if (progressData.rating) {
    const totalRatings = this.progress.reduce((sum, p) => sum + (p.rating || 0), 0);
    this.averageRating = ((totalRatings + progressData.rating) / (this.progress.length + 1)).toFixed(1);
  }
  
  // Update current week and day
  const totalWorkouts = this.totalWorkoutsCompleted;
  const workoutsPerWeek = this.daysPerWeek;
  this.currentWeek = Math.floor(totalWorkouts / workoutsPerWeek) + 1;
  this.currentDay = (totalWorkouts % workoutsPerWeek) + 1;
  
  // Check if plan is completed
  const totalWeeks = this.duration;
  if (this.currentWeek > totalWeeks) {
    this.status = 'Completed';
  }
  
  this.progress.push(progressData);
  return this.save();
};

// Method to get current timeline info
workoutPlanSchema.methods.getTimelineInfo = function() {
  const now = new Date();
  const startDate = this.activatedAt || this.startDate;
  const daysElapsed = Math.floor((now - startDate) / (1000 * 60 * 60 * 24));
  const weeksElapsed = Math.floor(daysElapsed / 7);
  const totalDays = this.duration * 7;
  const daysRemaining = Math.max(0, totalDays - daysElapsed);
  const completionPercentage = Math.min(100, Math.round((daysElapsed / totalDays) * 100));
  
  return {
    currentWeek: this.currentWeek,
    currentDay: this.currentDay,
    totalWeeks: this.duration,
    daysElapsed,
    weeksElapsed,
    daysRemaining,
    completionPercentage,
    streakDays: this.streakDays,
    totalWorkoutsCompleted: this.totalWorkoutsCompleted,
    totalCaloriesBurned: this.totalCaloriesBurned,
    averageRating: this.averageRating,
  };
};

// Set end date based on start date and duration
workoutPlanSchema.pre('save', function(next) {
  if (this.isNew && this.startDate && this.duration) {
    const endDate = new Date(this.startDate);
    endDate.setDate(endDate.getDate() + (this.duration * 7));
    this.endDate = endDate;
  }
  next();
});

const WorkoutPlan = mongoose.model('WorkoutPlan', workoutPlanSchema);

export default WorkoutPlan;
