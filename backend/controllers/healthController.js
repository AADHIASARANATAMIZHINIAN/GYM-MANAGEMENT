import User from '../models/User.js';
import WorkoutPlan from '../models/WorkoutPlan.js';

// @desc    Update user health metrics
// @route   PUT /api/health/metrics
// @access  Private
export const updateHealthMetrics = async (req, res) => {
  try {
    const userId = req.user.id;
    const { age, gender, height, weight, targetWeight, activityLevel, fitnessGoal, healthConditions, dietaryRestrictions } = req.body;

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    // Update health metrics
    user.healthMetrics = {
      age,
      gender,
      height,
      weight,
      targetWeight,
      activityLevel,
      fitnessGoal,
      healthConditions: healthConditions || [],
      dietaryRestrictions: dietaryRestrictions || [],
    };

    // Calculate and save BMI, BMR, TDEE, and calorie goal
    user.healthMetrics.bmi = user.calculateBMI();
    user.healthMetrics.bmr = user.calculateBMR();
    user.healthMetrics.tdee = user.calculateTDEE();
    user.healthMetrics.dailyCalorieGoal = user.getCalorieGoal();

    await user.save();

    res.status(200).json({
      success: true,
      message: 'Health metrics updated successfully',
      data: user.healthMetrics,
    });
  } catch (error) {
    console.error('Error updating health metrics:', error);
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
};

// @desc    Get user health metrics and recommendations
// @route   GET /api/health/metrics
// @access  Private
export const getHealthMetrics = async (req, res) => {
  try {
    const userId = req.user.id;
    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    // Calculate real-time values
    const bmi = user.calculateBMI();
    const bmr = user.calculateBMR();
    const tdee = user.calculateTDEE();
    const calorieGoal = user.getCalorieGoal();

    // Get recommendations
    const recommendations = getWorkoutRecommendations(user);

    res.status(200).json({
      success: true,
      data: {
        healthMetrics: user.healthMetrics,
        calculated: {
          bmi,
          bmr,
          tdee,
          dailyCalorieGoal: calorieGoal,
          bmiCategory: getBMICategory(bmi),
        },
        recommendations,
      },
    });
  } catch (error) {
    console.error('Error fetching health metrics:', error);
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
};

// @desc    Get workout plan recommendations based on health metrics
// @route   GET /api/health/recommendations
// @access  Private
export const getWorkoutPlanRecommendations = async (req, res) => {
  try {
    const userId = req.user.id;
    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const recommendations = getWorkoutRecommendations(user);

    res.status(200).json({
      success: true,
      data: recommendations,
    });
  } catch (error) {
    console.error('Error getting recommendations:', error);
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
};

// Helper function to get BMI category
const getBMICategory = (bmi) => {
  if (!bmi) return 'Unknown';
  
  if (bmi < 18.5) return 'Underweight';
  if (bmi < 25) return 'Normal weight';
  if (bmi < 30) return 'Overweight';
  return 'Obese';
};

// Helper function to get workout recommendations
const getWorkoutRecommendations = (user) => {
  const { fitnessGoal, activityLevel, healthConditions, bmi } = user.healthMetrics || {};
  
  const recommendations = {
    workoutTypes: [],
    frequency: '',
    duration: '',
    intensity: '',
    tips: [],
    warnings: [],
  };

  // Recommendations based on fitness goal
  switch (fitnessGoal) {
    case 'Weight Loss':
      recommendations.workoutTypes = ['Cardio', 'HIIT', 'Strength Training'];
      recommendations.frequency = '5-6 days per week';
      recommendations.duration = '45-60 minutes per session';
      recommendations.intensity = 'Moderate to High';
      recommendations.tips = [
        'Focus on high-intensity interval training (HIIT)',
        'Combine cardio with strength training for best results',
        'Maintain a calorie deficit while ensuring adequate protein intake',
        'Track your calorie burn and adjust as needed',
      ];
      break;

    case 'Muscle Gain':
      recommendations.workoutTypes = ['Strength Training', 'Progressive Overload', 'Compound Exercises'];
      recommendations.frequency = '4-5 days per week';
      recommendations.duration = '60-90 minutes per session';
      recommendations.intensity = 'High';
      recommendations.tips = [
        'Focus on compound movements (squats, deadlifts, bench press)',
        'Progressive overload is key - increase weight gradually',
        'Ensure 48 hours rest between training same muscle groups',
        'Maintain caloric surplus with high protein intake (1.6-2.2g per kg body weight)',
      ];
      break;

    case 'Endurance':
      recommendations.workoutTypes = ['Cardio', 'Running', 'Cycling', 'Swimming'];
      recommendations.frequency = '4-6 days per week';
      recommendations.duration = '30-90 minutes per session';
      recommendations.intensity = 'Moderate';
      recommendations.tips = [
        'Gradually increase distance/time rather than speed',
        'Include one long session per week',
        'Cross-train to prevent overuse injuries',
        'Focus on steady-state cardio with interval training once a week',
      ];
      break;

    case 'Flexibility':
      recommendations.workoutTypes = ['Yoga', 'Pilates', 'Stretching'];
      recommendations.frequency = '3-5 days per week';
      recommendations.duration = '30-60 minutes per session';
      recommendations.intensity = 'Low to Moderate';
      recommendations.tips = [
        'Hold stretches for 30-60 seconds',
        'Practice dynamic stretching before workouts',
        'Static stretching after workouts or on rest days',
        'Be consistent - flexibility improves over time',
      ];
      break;

    case 'General Fitness':
      recommendations.workoutTypes = ['Mixed Training', 'Cardio', 'Strength', 'Flexibility'];
      recommendations.frequency = '3-5 days per week';
      recommendations.duration = '30-60 minutes per session';
      recommendations.intensity = 'Moderate';
      recommendations.tips = [
        'Balance cardio, strength, and flexibility training',
        '2-3 days strength, 2-3 days cardio, 1-2 days flexibility',
        'Stay active on rest days with light walking or yoga',
        'Listen to your body and adjust as needed',
      ];
      break;

    default:
      recommendations.workoutTypes = ['Cardio', 'Strength Training'];
      recommendations.frequency = '3-4 days per week';
      recommendations.duration = '30-45 minutes per session';
      recommendations.intensity = 'Moderate';
  }

  // Adjust based on activity level
  if (activityLevel === 'Sedentary') {
    recommendations.warnings.push('Start slowly and gradually increase intensity');
    recommendations.warnings.push('Consider beginning with low-impact exercises');
  } else if (activityLevel === 'Extremely Active') {
    recommendations.tips.push('Ensure adequate recovery time');
    recommendations.tips.push('Monitor for signs of overtraining');
  }

  // Health condition warnings
  if (healthConditions && healthConditions.length > 0) {
    recommendations.warnings.push('⚠️ Consult with a healthcare provider before starting a new exercise program');
    
    if (healthConditions.includes('Diabetes')) {
      recommendations.warnings.push('Monitor blood sugar levels before and after exercise');
      recommendations.tips.push('Keep quick-acting carbs available during workouts');
    }
    
    if (healthConditions.includes('Hypertension')) {
      recommendations.warnings.push('Avoid heavy lifting and valsalva maneuver');
      recommendations.tips.push('Focus on moderate-intensity aerobic exercises');
    }
    
    if (healthConditions.includes('Asthma')) {
      recommendations.warnings.push('Keep inhaler accessible during workouts');
      recommendations.tips.push('Warm up thoroughly and avoid cold, dry air');
    }
  }

  // BMI-based recommendations
  const bmiValue = parseFloat(bmi);
  if (bmiValue && bmiValue > 30) {
    recommendations.warnings.push('Consider low-impact exercises to protect joints');
    recommendations.tips.push('Swimming and cycling are excellent low-impact options');
  } else if (bmiValue && bmiValue < 18.5) {
    recommendations.warnings.push('Focus on strength training and adequate nutrition');
    recommendations.tips.push('Ensure caloric surplus with nutrient-dense foods');
  }

  return recommendations;
};

// @desc    Calculate calorie burn estimation
// @route   POST /api/health/calculate-calories
// @access  Private
export const calculateCalorieBurn = async (req, res) => {
  try {
    const userId = req.user.id;
    const { activityType, duration } = req.body; // duration in minutes

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const weight = user.healthMetrics?.weight;
    if (!weight) {
      return res.status(400).json({ success: false, message: 'Please update your health metrics first' });
    }

    // MET (Metabolic Equivalent of Task) values for different activities
    const metValues = {
      'Cardio': 7.0,
      'Running': 9.0,
      'Cycling': 8.0,
      'Swimming': 8.5,
      'Yoga': 3.0,
      'Pilates': 3.5,
      'Zumba': 7.0,
      'CrossFit': 9.5,
      'Boxing': 9.0,
      'Strength Training': 6.0,
      'Personal Training': 6.5,
      'Group Class': 7.0,
      'Walking': 3.5,
      'HIIT': 10.0,
    };

    const met = metValues[activityType] || 5.0;
    
    // Calories burned = MET × weight (kg) × duration (hours)
    const caloriesBurned = Math.round(met * weight * (duration / 60));

    res.status(200).json({
      success: true,
      data: {
        activityType,
        duration,
        caloriesBurned,
        met,
      },
    });
  } catch (error) {
    console.error('Error calculating calories:', error);
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
};
