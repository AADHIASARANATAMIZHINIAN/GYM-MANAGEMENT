import User from '../models/User.js';
import WorkoutPlan from '../models/WorkoutPlan.js';

// @desc    Generate AI workout plan based on user health metrics
// @route   POST /api/ai/generate-workout-plan
// @access  Private
export const generateWorkoutPlan = async (req, res) => {
  try {
    const userId = req.user.id;
    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const { fitnessGoal, activityLevel, bmi, healthConditions } = user.healthMetrics || {};

    if (!fitnessGoal || !activityLevel) {
      return res.status(400).json({ 
        success: false, 
        message: 'Please complete your health profile first to get AI recommendations' 
      });
    }

    // Generate workout plan based on health metrics
    const workoutPlan = buildWorkoutPlan(user);

    // Check if similar plan already exists
    const existingPlan = await WorkoutPlan.findOne({
      assignedTo: userId,
      category: workoutPlan.category,
      status: { $in: ['Active', 'Paused'] }
    });

    if (existingPlan) {
      return res.status(400).json({
        success: false,
        message: `You already have an active ${workoutPlan.category} plan. Complete or cancel it first.`
      });
    }

    // Create the workout plan
    const newPlan = await WorkoutPlan.create({
      ...workoutPlan,
      assignedTo: userId,
      createdBy: userId,
    });

    await newPlan.populate('assignedTo', 'name email');

    console.log(`[AI] Generated ${workoutPlan.category} plan for ${user.email}`);

    res.status(201).json({
      success: true,
      message: 'AI-generated workout plan created successfully!',
      data: newPlan,
    });
  } catch (error) {
    console.error('Error generating workout plan:', error);
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
};

// Helper function to build workout plan based on user profile
const buildWorkoutPlan = (user) => {
  const { fitnessGoal, activityLevel, bmi, age, gender, healthConditions } = user.healthMetrics || {};
  const bmiValue = parseFloat(bmi);

  // Map fitness goal to valid workout category
  const categoryMap = {
    'Weight Loss': 'Weight Loss',
    'Muscle Gain': 'Muscle Gain',
    'Endurance': 'Endurance',
    'Flexibility': 'Flexibility',
    'Maintenance': 'General Fitness',
    'General Fitness': 'General Fitness',
  };

  let plan = {
    title: '',
    description: '',
    category: categoryMap[fitnessGoal] || 'General Fitness',
    difficulty: getDifficulty(activityLevel),
    duration: 8, // default 8 weeks
    daysPerWeek: 4,
    goals: '',
    schedule: [],
  };

  // Customize based on fitness goal
  switch (fitnessGoal) {
    case 'Weight Loss':
      plan = {
        ...plan,
        title: 'AI-Generated Weight Loss Program',
        description: 'Personalized fat-burning program combining cardio and strength training for maximum calorie burn',
        daysPerWeek: bmiValue > 30 ? 5 : 4,
        duration: bmiValue > 30 ? 12 : 8,
        goals: `Achieve healthy weight loss through consistent exercise and proper nutrition. Target: ${bmiValue > 30 ? '10-15' : '5-8'} kg over ${bmiValue > 30 ? '12' : '8'} weeks.`,
        schedule: getWeightLossSchedule(activityLevel, bmiValue, healthConditions),
      };
      break;

    case 'Muscle Gain':
      plan = {
        ...plan,
        title: 'AI-Generated Muscle Building Program',
        description: 'Progressive overload strength training designed to maximize muscle growth and strength gains',
        daysPerWeek: activityLevel === 'Extremely Active' ? 6 : 5,
        duration: 12,
        goals: 'Build lean muscle mass through compound movements and progressive overload. Target: 3-6 kg muscle gain.',
        schedule: getMuscleGainSchedule(activityLevel, age, gender),
      };
      break;

    case 'Endurance':
      plan = {
        ...plan,
        title: 'AI-Generated Endurance Training',
        description: 'Build cardiovascular fitness and stamina through progressive distance and intensity training',
        daysPerWeek: 5,
        duration: 10,
        goals: 'Improve cardiovascular endurance and stamina. Increase VO2 max and running/cycling distance.',
        schedule: getEnduranceSchedule(activityLevel, age),
      };
      break;

    case 'Flexibility':
      plan = {
        ...plan,
        title: 'AI-Generated Flexibility Program',
        description: 'Comprehensive stretching and mobility routine to improve range of motion and reduce injury risk',
        daysPerWeek: 5,
        duration: 6,
        goals: 'Increase flexibility by 40% and improve joint mobility. Reduce muscle tension and improve posture.',
        schedule: getFlexibilitySchedule(age, healthConditions),
      };
      break;

    case 'Maintenance':
      plan = {
        ...plan,
        title: 'AI-Generated Maintenance Program',
        description: 'Balanced program to maintain current fitness level and prevent regression',
        daysPerWeek: 3,
        duration: 8,
        goals: 'Maintain current fitness level, preserve muscle mass, and stay active consistently.',
        schedule: getGeneralFitnessSchedule(activityLevel, age),
      };
      break;

    case 'General Fitness':
      plan = {
        ...plan,
        title: 'AI-Generated Balanced Fitness Program',
        description: 'Well-rounded program combining strength, cardio, and flexibility for overall fitness',
        daysPerWeek: 4,
        duration: 8,
        goals: 'Develop balanced fitness across all domains. Improve strength, endurance, and flexibility.',
        schedule: getGeneralFitnessSchedule(activityLevel, age),
      };
      break;

    default:
      plan = {
        ...plan,
        title: 'AI-Generated Custom Workout Program',
        description: 'Personalized workout program tailored to your fitness level and goals',
        schedule: getGeneralFitnessSchedule(activityLevel, age),
      };
  }

  return plan;
};

// Helper: Determine difficulty based on activity level
const getDifficulty = (activityLevel) => {
  switch (activityLevel) {
    case 'Sedentary':
    case 'Lightly Active':
      return 'Beginner';
    case 'Moderately Active':
    case 'Very Active':
      return 'Intermediate';
    case 'Extremely Active':
      return 'Advanced';
    default:
      return 'Beginner';
  }
};

// Weight Loss Workout Schedule
const getWeightLossSchedule = (activityLevel, bmi, healthConditions) => {
  const lowImpact = bmi > 30 || (healthConditions && healthConditions.length > 0);
  
  return [
    {
      day: 'Day 1',
      focus: 'Cardio & Fat Burn',
      exercises: lowImpact ? [
        { name: 'Walking (Brisk Pace)', sets: 1, reps: '30 min', restTime: 0, notes: 'Low impact, steady pace' },
        { name: 'Elliptical Trainer', sets: 1, reps: '15 min', restTime: 0, notes: 'Moderate resistance' },
        { name: 'Seated Leg Press', sets: 3, reps: '15', restTime: 60, notes: 'Light weight' },
        { name: 'Standing Calf Raises', sets: 3, reps: '20', restTime: 45 },
      ] : [
        { name: 'Treadmill Intervals', sets: 6, reps: '2 min run, 1 min walk', restTime: 0, notes: 'High intensity' },
        { name: 'Jump Rope', sets: 4, reps: '2 min', restTime: 60 },
        { name: 'Burpees', sets: 3, reps: '10', restTime: 90 },
        { name: 'Mountain Climbers', sets: 3, reps: '30', restTime: 60 },
      ],
    },
    {
      day: 'Day 2',
      focus: 'Upper Body Strength',
      exercises: [
        { name: 'Push-ups (Modified if needed)', sets: 3, reps: '10-12', restTime: 60 },
        { name: 'Dumbbell Rows', sets: 3, reps: '12', restTime: 60, notes: 'Focus on form' },
        { name: 'Shoulder Press', sets: 3, reps: '10', restTime: 60 },
        { name: 'Plank Hold', sets: 3, reps: '30-45 sec', restTime: 60 },
        { name: 'Tricep Dips', sets: 3, reps: '10', restTime: 60 },
      ],
    },
    {
      day: 'Day 3',
      focus: 'Lower Body & Core',
      exercises: [
        { name: 'Bodyweight Squats', sets: 4, reps: '15', restTime: 60 },
        { name: 'Walking Lunges', sets: 3, reps: '12 each leg', restTime: 60 },
        { name: 'Glute Bridges', sets: 4, reps: '15', restTime: 45 },
        { name: 'Russian Twists', sets: 3, reps: '20', restTime: 45 },
        { name: 'Bicycle Crunches', sets: 3, reps: '20', restTime: 45 },
      ],
    },
    {
      day: 'Day 4',
      focus: 'HIIT Cardio Blast',
      exercises: lowImpact ? [
        { name: 'Stationary Bike', sets: 1, reps: '30 min', restTime: 0, notes: 'Moderate intensity' },
        { name: 'Step-ups', sets: 3, reps: '15 each leg', restTime: 60, notes: 'Use low step' },
        { name: 'Arm Circles', sets: 3, reps: '30 each direction', restTime: 30 },
        { name: 'Wall Push-ups', sets: 3, reps: '15', restTime: 60 },
      ] : [
        { name: 'High Knees', sets: 5, reps: '45 sec', restTime: 60 },
        { name: 'Box Jumps', sets: 4, reps: '10', restTime: 90 },
        { name: 'Kettlebell Swings', sets: 4, reps: '15', restTime: 60 },
        { name: 'Battle Ropes', sets: 3, reps: '30 sec', restTime: 60 },
      ],
    },
  ];
};

// Muscle Gain Workout Schedule
const getMuscleGainSchedule = (activityLevel, age, gender) => {
  return [
    {
      day: 'Day 1',
      focus: 'Chest & Triceps',
      exercises: [
        { name: 'Barbell Bench Press', sets: 4, reps: '8-10', restTime: 120, notes: 'Progressive overload' },
        { name: 'Incline Dumbbell Press', sets: 3, reps: '10-12', restTime: 90 },
        { name: 'Cable Flyes', sets: 3, reps: '12-15', restTime: 60 },
        { name: 'Tricep Pushdowns', sets: 3, reps: '12', restTime: 60 },
        { name: 'Overhead Tricep Extension', sets: 3, reps: '10-12', restTime: 60 },
      ],
    },
    {
      day: 'Day 2',
      focus: 'Back & Biceps',
      exercises: [
        { name: 'Deadlift', sets: 4, reps: '6-8', restTime: 180, notes: 'King of exercises' },
        { name: 'Pull-ups/Lat Pulldowns', sets: 4, reps: '8-10', restTime: 90 },
        { name: 'Barbell Rows', sets: 3, reps: '10', restTime: 90 },
        { name: 'Barbell Curls', sets: 3, reps: '10-12', restTime: 60 },
        { name: 'Hammer Curls', sets: 3, reps: '12', restTime: 60 },
      ],
    },
    {
      day: 'Day 3',
      focus: 'Legs',
      exercises: [
        { name: 'Barbell Squats', sets: 5, reps: '8-10', restTime: 180, notes: 'Focus on depth' },
        { name: 'Romanian Deadlifts', sets: 4, reps: '10', restTime: 120 },
        { name: 'Leg Press', sets: 3, reps: '12-15', restTime: 90 },
        { name: 'Leg Curls', sets: 3, reps: '12', restTime: 60 },
        { name: 'Calf Raises', sets: 4, reps: '15-20', restTime: 60 },
      ],
    },
    {
      day: 'Day 4',
      focus: 'Shoulders & Abs',
      exercises: [
        { name: 'Military Press', sets: 4, reps: '8-10', restTime: 120 },
        { name: 'Lateral Raises', sets: 4, reps: '12-15', restTime: 60 },
        { name: 'Front Raises', sets: 3, reps: '12', restTime: 60 },
        { name: 'Face Pulls', sets: 3, reps: '15', restTime: 60 },
        { name: 'Hanging Leg Raises', sets: 3, reps: '12-15', restTime: 60 },
      ],
    },
    {
      day: 'Day 5',
      focus: 'Full Body Power',
      exercises: [
        { name: 'Clean and Press', sets: 4, reps: '6', restTime: 180, notes: 'Explosive power' },
        { name: 'Front Squats', sets: 4, reps: '8', restTime: 120 },
        { name: 'Weighted Pull-ups', sets: 3, reps: '8', restTime: 120 },
        { name: 'Farmer Walks', sets: 3, reps: '50m', restTime: 90, notes: 'Heavy load' },
      ],
    },
  ];
};

// Endurance Training Schedule
const getEnduranceSchedule = (activityLevel, age) => {
  return [
    {
      day: 'Day 1',
      focus: 'Long Steady Run',
      exercises: [
        { name: 'Distance Running', sets: 1, reps: '45-60 min', restTime: 0, notes: 'Easy conversational pace' },
        { name: 'Cool-down Walk', sets: 1, reps: '10 min', restTime: 0 },
        { name: 'Quad Stretches', sets: 2, reps: '60 sec each', restTime: 30 },
      ],
    },
    {
      day: 'Day 2',
      focus: 'Interval Training',
      exercises: [
        { name: 'Track Intervals', sets: 8, reps: '400m fast, 200m jog', restTime: 0, notes: 'Build speed' },
        { name: 'Core Planks', sets: 3, reps: '60 sec', restTime: 60 },
      ],
    },
    {
      day: 'Day 3',
      focus: 'Cross Training',
      exercises: [
        { name: 'Cycling', sets: 1, reps: '60 min', restTime: 0, notes: 'Moderate intensity' },
        { name: 'Leg Strengthening', sets: 3, reps: '15 squats', restTime: 60 },
      ],
    },
    {
      day: 'Day 4',
      focus: 'Tempo Run',
      exercises: [
        { name: 'Tempo Run', sets: 1, reps: '30-40 min', restTime: 0, notes: 'Comfortably hard pace' },
        { name: 'Strides', sets: 6, reps: '100m', restTime: 60, notes: 'Form drills' },
      ],
    },
    {
      day: 'Day 5',
      focus: 'Recovery Run',
      exercises: [
        { name: 'Easy Run', sets: 1, reps: '30 min', restTime: 0, notes: 'Very easy pace' },
        { name: 'Dynamic Stretching', sets: 1, reps: '15 min', restTime: 0 },
      ],
    },
  ];
};

// Flexibility Training Schedule
const getFlexibilitySchedule = (age, healthConditions) => {
  return [
    {
      day: 'Day 1',
      focus: 'Lower Body Flexibility',
      exercises: [
        { name: 'Hamstring Stretches', sets: 3, reps: '60 sec hold', restTime: 30, notes: 'Gentle, no bouncing' },
        { name: 'Hip Flexor Stretches', sets: 3, reps: '45 sec each', restTime: 30 },
        { name: 'Pigeon Pose', sets: 2, reps: '90 sec each', restTime: 30 },
        { name: 'Butterfly Stretch', sets: 3, reps: '60 sec', restTime: 30 },
        { name: 'Calf Stretches', sets: 3, reps: '45 sec each', restTime: 30 },
      ],
    },
    {
      day: 'Day 2',
      focus: 'Upper Body & Spine',
      exercises: [
        { name: 'Cat-Cow Stretch', sets: 4, reps: '10 reps', restTime: 20 },
        { name: 'Thoracic Rotations', sets: 3, reps: '10 each side', restTime: 30 },
        { name: 'Shoulder Circles', sets: 3, reps: '20 each direction', restTime: 20 },
        { name: 'Neck Stretches', sets: 3, reps: '30 sec each direction', restTime: 20 },
        { name: 'Seated Spinal Twist', sets: 3, reps: '60 sec each', restTime: 30 },
      ],
    },
    {
      day: 'Day 3',
      focus: 'Full Body Flow',
      exercises: [
        { name: 'Sun Salutations', sets: 6, reps: '1 flow', restTime: 60, notes: 'Smooth transitions' },
        { name: 'Downward Dog', sets: 3, reps: '60 sec', restTime: 30 },
        { name: 'Child Pose', sets: 2, reps: '90 sec', restTime: 30 },
        { name: 'Cobra Pose', sets: 3, reps: '45 sec', restTime: 30 },
      ],
    },
  ];
};

// General Fitness Schedule
const getGeneralFitnessSchedule = (activityLevel, age) => {
  return [
    {
      day: 'Day 1',
      focus: 'Full Body Strength',
      exercises: [
        { name: 'Goblet Squats', sets: 3, reps: '12', restTime: 60 },
        { name: 'Push-ups', sets: 3, reps: '10-15', restTime: 60 },
        { name: 'Dumbbell Rows', sets: 3, reps: '12 each', restTime: 60 },
        { name: 'Plank', sets: 3, reps: '45 sec', restTime: 60 },
        { name: 'Dumbbell Shoulder Press', sets: 3, reps: '10', restTime: 60 },
      ],
    },
    {
      day: 'Day 2',
      focus: 'Cardio & Core',
      exercises: [
        { name: 'Jogging/Cycling', sets: 1, reps: '30 min', restTime: 0, notes: 'Moderate pace' },
        { name: 'Russian Twists', sets: 3, reps: '20', restTime: 45 },
        { name: 'Leg Raises', sets: 3, reps: '12', restTime: 45 },
        { name: 'Side Planks', sets: 3, reps: '30 sec each', restTime: 45 },
      ],
    },
    {
      day: 'Day 3',
      focus: 'Lower Body & Mobility',
      exercises: [
        { name: 'Lunges', sets: 3, reps: '12 each leg', restTime: 60 },
        { name: 'Step-ups', sets: 3, reps: '15 each', restTime: 60 },
        { name: 'Hip Bridges', sets: 3, reps: '15', restTime: 45 },
        { name: 'Yoga Flow', sets: 2, reps: '5 min', restTime: 30 },
      ],
    },
    {
      day: 'Day 4',
      focus: 'Active Recovery',
      exercises: [
        { name: 'Light Cardio', sets: 1, reps: '20 min', restTime: 0, notes: 'Easy pace' },
        { name: 'Full Body Stretching', sets: 1, reps: '15 min', restTime: 0 },
        { name: 'Foam Rolling', sets: 1, reps: '10 min', restTime: 0 },
      ],
    },
  ];
};
