import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please provide a name'],
      trim: true,
      maxlength: [50, 'Name cannot exceed 50 characters'],
    },
    email: {
      type: String,
      required: [true, 'Please provide an email'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [
        /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
        'Please provide a valid email',
      ],
    },
    password: {
      type: String,
      required: [true, 'Please provide a password'],
      minlength: [6, 'Password must be at least 6 characters'],
      select: false, // Don't return password by default
    },
    role: {
      type: String,
      enum: ['Admin', 'Member', 'Trainer', 'User'],
      default: 'Member',
    },
    trainerInfo: {
      specialization: [String], // e.g., ['Yoga', 'CrossFit', 'Personal Training']
      experience: Number, // years
      certifications: [String],
      hourlyRate: Number, // in INR
      availability: [{
        day: String,
        startTime: String,
        endTime: String,
      }],
      rating: {
        type: Number,
        default: 0,
        min: 0,
        max: 5,
      },
      totalSessions: {
        type: Number,
        default: 0,
      },
    },
    phone: {
      type: String,
      trim: true,
    },
    address: {
      type: String,
      trim: true,
    },
    membershipType: {
      type: String,
      enum: ['Monthly', 'Quarterly', 'Yearly', 'None'],
      default: 'None',
    },
    membershipStartDate: {
      type: Date,
    },
    membershipEndDate: {
      type: Date,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    emergencyContact: {
      name: String,
      phone: String,
      relation: String,
    },
    medicalConditions: {
      type: String,
      trim: true,
    },
    healthMetrics: {
      age: {
        type: Number,
        min: 10,
        max: 120,
      },
      gender: {
        type: String,
        enum: ['Male', 'Female', 'Other'],
      },
      height: {
        type: Number, // in cm
        min: 50,
        max: 300,
      },
      weight: {
        type: Number, // in kg
        min: 20,
        max: 500,
      },
      targetWeight: {
        type: Number, // in kg
      },
      bmi: {
        type: Number,
      },
      activityLevel: {
        type: String,
        enum: ['Sedentary', 'Lightly Active', 'Moderately Active', 'Very Active', 'Extremely Active'],
        default: 'Sedentary',
      },
      fitnessGoal: {
        type: String,
        enum: ['Weight Loss', 'Muscle Gain', 'Maintenance', 'Endurance', 'Flexibility', 'General Fitness'],
        default: 'General Fitness',
      },
      bmr: {
        type: Number, // Basal Metabolic Rate
      },
      tdee: {
        type: Number, // Total Daily Energy Expenditure
      },
      dailyCalorieGoal: {
        type: Number,
      },
      healthConditions: [String], // e.g., ['Diabetes', 'Hypertension', 'Asthma']
      dietaryRestrictions: [String],
    },
  },
  {
    timestamps: true,
  }
);

// Hash password before saving
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) {
    return next();
  }
  
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Method to compare passwords
userSchema.methods.comparePassword = async function (candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

// Method to check if membership is valid
userSchema.methods.isMembershipValid = function () {
  if (!this.membershipEndDate) return false;
  return new Date() < new Date(this.membershipEndDate);
};

// Method to calculate BMI
userSchema.methods.calculateBMI = function () {
  if (this.healthMetrics?.height && this.healthMetrics?.weight) {
    const heightInMeters = this.healthMetrics.height / 100;
    return (this.healthMetrics.weight / (heightInMeters * heightInMeters)).toFixed(2);
  }
  return null;
};

// Method to calculate BMR (Basal Metabolic Rate)
userSchema.methods.calculateBMR = function () {
  const { age, gender, height, weight } = this.healthMetrics || {};
  if (!age || !gender || !height || !weight) return null;
  
  // Mifflin-St Jeor Equation
  if (gender === 'Male') {
    return (10 * weight + 6.25 * height - 5 * age + 5).toFixed(0);
  } else {
    return (10 * weight + 6.25 * height - 5 * age - 161).toFixed(0);
  }
};

// Method to calculate TDEE (Total Daily Energy Expenditure)
userSchema.methods.calculateTDEE = function () {
  const bmr = this.calculateBMR();
  if (!bmr) return null;
  
  const activityMultipliers = {
    'Sedentary': 1.2,
    'Lightly Active': 1.375,
    'Moderately Active': 1.55,
    'Very Active': 1.725,
    'Extremely Active': 1.9,
  };
  
  const multiplier = activityMultipliers[this.healthMetrics?.activityLevel] || 1.2;
  return (bmr * multiplier).toFixed(0);
};

// Method to get daily calorie goal based on fitness goal
userSchema.methods.getCalorieGoal = function () {
  const tdee = this.calculateTDEE();
  if (!tdee) return null;
  
  const goalAdjustments = {
    'Weight Loss': -500, // 0.5 kg/week loss
    'Muscle Gain': 300, // Moderate surplus
    'Maintenance': 0,
    'Endurance': 200,
    'Flexibility': 0,
    'General Fitness': 0,
  };
  
  const adjustment = goalAdjustments[this.healthMetrics?.fitnessGoal] || 0;
  return parseInt(tdee) + adjustment;
};

const User = mongoose.model('User', userSchema);

export default User;
