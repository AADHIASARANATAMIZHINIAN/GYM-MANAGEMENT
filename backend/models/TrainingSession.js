import mongoose from 'mongoose';

const trainingSessionSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Please provide session title'],
      trim: true,
    },
    trainer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Please assign a trainer'],
    },
    sessionType: {
      type: String,
      enum: ['Personal Training', 'Group Class', 'Yoga', 'Zumba', 'CrossFit', 'Boxing', 'Cardio', 'Strength', 'Other'],
      required: true,
    },
    description: {
      type: String,
      trim: true,
    },
    duration: {
      type: Number, // in minutes
      required: true,
      min: 15,
      max: 180,
    },
    maxParticipants: {
      type: Number,
      default: 1, // 1 for personal training, more for group classes
    },
    schedule: {
      date: {
        type: Date,
        required: true,
      },
      startTime: {
        type: String, // e.g., "09:00"
        required: true,
      },
      endTime: {
        type: String,
        required: true,
      },
    },
    recurring: {
      enabled: {
        type: Boolean,
        default: false,
      },
      frequency: {
        type: String,
        enum: ['Daily', 'Weekly', 'Monthly'],
      },
      daysOfWeek: [String], // e.g., ['Monday', 'Wednesday', 'Friday']
    },
    price: {
      type: Number, // in INR
      required: true,
      min: 0,
    },
    location: {
      type: String,
      default: 'Main Gym Floor',
    },
    bookings: [{
      member: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
      bookedAt: {
        type: Date,
        default: Date.now,
      },
      status: {
        type: String,
        enum: ['Confirmed', 'Cancelled', 'Completed'],
        default: 'Confirmed',
      },
      attended: {
        type: Boolean,
        default: false,
      },
      caloriesBurned: {
        type: Number,
        default: 0,
      },
      performance: {
        type: String,
        enum: ['Excellent', 'Good', 'Average', 'Needs Improvement'],
      },
      completedAt: {
        type: Date,
      },
      feedback: {
        type: String,
      },
      rating: {
        type: Number,
        min: 1,
        max: 5,
      },
    }],
    status: {
      type: String,
      enum: ['Scheduled', 'Ongoing', 'Completed', 'Cancelled'],
      default: 'Scheduled',
    },
    notes: {
      type: String,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  {
    timestamps: true,
  }
);

// Virtual for available slots
trainingSessionSchema.virtual('availableSlots').get(function() {
  return this.maxParticipants - this.bookings.filter(b => b.status === 'Confirmed').length;
});

// Method to check if session is full
trainingSessionSchema.methods.isFull = function() {
  const confirmedBookings = this.bookings.filter(b => b.status === 'Confirmed').length;
  return confirmedBookings >= this.maxParticipants;
};

// Method to check if user is already booked
trainingSessionSchema.methods.isUserBooked = function(userId) {
  return this.bookings.some(b => 
    b.member.toString() === userId.toString() && b.status === 'Confirmed'
  );
};

const TrainingSession = mongoose.model('TrainingSession', trainingSessionSchema);

export default TrainingSession;
