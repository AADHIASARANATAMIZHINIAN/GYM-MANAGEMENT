import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './models/User.js';
import TrainingSession from './models/TrainingSession.js';
import WorkoutPlan from './models/WorkoutPlan.js';
import connectDB from './config/db.js';

dotenv.config();

// Connect to database
connectDB();

const seedTrainingAndWorkouts = async () => {
  try {
    console.log('🌱 Seeding training sessions and workout plans...');

    // Get existing users
    const admin = await User.findOne({ email: 'admin@gym.com' });
    const member = await User.findOne({ email: 'john@example.com' });

    if (!admin || !member) {
      console.error('❌ Admin or member user not found. Please run seedUsers.js first.');
      process.exit(1);
    }

    // Create a trainer user if not exists
    let trainer = await User.findOne({ role: 'Trainer' });
    if (!trainer) {
      trainer = await User.create({
        name: 'Mike Johnson',
        email: 'trainer@gym.com',
        password: 'trainer123',
        role: 'Trainer',
        phone: '+91-9876543210',
        trainerInfo: {
          specialization: ['Personal Training', 'Strength Training', 'CrossFit'],
          experience: 8,
          certifications: ['NASM-CPT', 'CrossFit Level 2', 'Precision Nutrition'],
          hourlyRate: 1500, // INR
          availability: [
            { day: 'Monday', startTime: '06:00', endTime: '20:00' },
            { day: 'Tuesday', startTime: '06:00', endTime: '20:00' },
            { day: 'Wednesday', startTime: '06:00', endTime: '20:00' },
            { day: 'Thursday', startTime: '06:00', endTime: '20:00' },
            { day: 'Friday', startTime: '06:00', endTime: '20:00' },
            { day: 'Saturday', startTime: '08:00', endTime: '14:00' },
          ],
          rating: 4.8,
          totalSessions: 250,
        },
        isActive: true,
      });
      console.log('✅ Trainer created: trainer@gym.com / trainer123');
    }

    // Clear existing training sessions and workout plans
    await TrainingSession.deleteMany({});
    await WorkoutPlan.deleteMany({});
    console.log('🗑️  Cleared existing training sessions and workout plans');

    // Create Training Sessions
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const nextWeek = new Date(today);
    nextWeek.setDate(nextWeek.getDate() + 7);

    const trainingSessions = [
      {
        title: 'Morning Strength Training',
        trainer: trainer._id,
        sessionType: 'Strength',
        description: 'Focus on compound movements: squats, deadlifts, bench press',
        duration: 60,
        maxParticipants: 1,
        schedule: {
          date: tomorrow,
          startTime: '07:00',
          endTime: '08:00',
        },
        price: 1500,
        location: 'Weight Room',
        status: 'Scheduled',
        createdBy: admin._id,
      },
      {
        title: 'HIIT Cardio Blast',
        trainer: trainer._id,
        sessionType: 'Cardio',
        description: 'High-intensity interval training for maximum calorie burn',
        duration: 45,
        maxParticipants: 8,
        schedule: {
          date: tomorrow,
          startTime: '09:00',
          endTime: '09:45',
        },
        price: 800,
        location: 'Studio A',
        status: 'Scheduled',
        createdBy: admin._id,
      },
      {
        title: 'Yoga Flow for Beginners',
        trainer: trainer._id,
        sessionType: 'Yoga',
        description: 'Gentle yoga practice focusing on breath and flexibility',
        duration: 60,
        maxParticipants: 15,
        schedule: {
          date: tomorrow,
          startTime: '10:00',
          endTime: '11:00',
        },
        price: 600,
        location: 'Studio B',
        status: 'Scheduled',
        createdBy: admin._id,
      },
      {
        title: 'CrossFit WOD',
        trainer: trainer._id,
        sessionType: 'CrossFit',
        description: 'Workout of the Day - functional fitness for all levels',
        duration: 60,
        maxParticipants: 12,
        schedule: {
          date: nextWeek,
          startTime: '18:00',
          endTime: '19:00',
        },
        price: 1200,
        location: 'CrossFit Box',
        status: 'Scheduled',
        createdBy: admin._id,
      },
      {
        title: 'Zumba Dance Party',
        trainer: trainer._id,
        sessionType: 'Zumba',
        description: 'Fun, high-energy dance workout to Latin rhythms',
        duration: 60,
        maxParticipants: 20,
        schedule: {
          date: nextWeek,
          startTime: '17:00',
          endTime: '18:00',
        },
        price: 500,
        location: 'Studio A',
        status: 'Scheduled',
        createdBy: admin._id,
      },
      {
        title: 'Boxing Fundamentals',
        trainer: trainer._id,
        sessionType: 'Boxing',
        description: 'Learn proper boxing techniques and get a killer workout',
        duration: 90,
        maxParticipants: 6,
        schedule: {
          date: nextWeek,
          startTime: '19:00',
          endTime: '20:30',
        },
        price: 1800,
        location: 'Boxing Ring',
        status: 'Scheduled',
        createdBy: admin._id,
      },
    ];

    const createdSessions = await TrainingSession.insertMany(trainingSessions);
    console.log(`✅ Created ${createdSessions.length} training sessions`);

    // Create Workout Plans
    const workoutPlans = [
      {
        title: 'Weight Loss Transformation - 8 Weeks',
        description: 'Comprehensive program combining cardio and strength training for effective weight loss',
        assignedTo: member._id,
        trainer: trainer._id,
        category: 'Weight Loss',
        difficulty: 'Beginner',
        duration: 8, // weeks
        daysPerWeek: 4,
        goals: 'Lose 5-8 kg through consistent exercise and calorie deficit. Improve cardiovascular endurance and build lean muscle.',
        schedule: [
          {
            day: 'Day 1',
            focus: 'Cardio & Core',
            exercises: [
              { name: 'Treadmill Running', sets: 1, reps: '30 min', restTime: 0, notes: 'Moderate pace, aim for 5-6 km' },
              { name: 'Plank Hold', sets: 3, reps: '45 sec', restTime: 60, notes: 'Keep body straight' },
              { name: 'Bicycle Crunches', sets: 3, reps: '20', restTime: 45 },
              { name: 'Mountain Climbers', sets: 3, reps: '30', restTime: 60 },
            ],
          },
          {
            day: 'Day 2',
            focus: 'Upper Body Strength',
            exercises: [
              { name: 'Push-ups', sets: 3, reps: '10-12', restTime: 60, notes: 'Modify on knees if needed' },
              { name: 'Dumbbell Rows', sets: 3, reps: '12', restTime: 60, notes: '8-10 kg dumbbells' },
              { name: 'Shoulder Press', sets: 3, reps: '10', restTime: 60 },
              { name: 'Tricep Dips', sets: 3, reps: '12', restTime: 60 },
            ],
          },
          {
            day: 'Day 3',
            focus: 'Lower Body Strength',
            exercises: [
              { name: 'Bodyweight Squats', sets: 4, reps: '15', restTime: 60, notes: 'Focus on form' },
              { name: 'Lunges', sets: 3, reps: '12 each leg', restTime: 60 },
              { name: 'Glute Bridges', sets: 3, reps: '15', restTime: 45 },
              { name: 'Calf Raises', sets: 3, reps: '20', restTime: 45 },
            ],
          },
          {
            day: 'Day 4',
            focus: 'HIIT Cardio',
            exercises: [
              { name: 'Burpees', sets: 4, reps: '10', restTime: 90, notes: 'High intensity' },
              { name: 'Jump Rope', sets: 4, reps: '2 min', restTime: 60 },
              { name: 'High Knees', sets: 4, reps: '45 sec', restTime: 60 },
              { name: 'Box Jumps', sets: 3, reps: '10', restTime: 90, notes: 'Use step if needed' },
            ],
          },
        ],
        startDate: new Date(),
        status: 'Active',
        createdBy: admin._id,
      },
      {
        title: 'Muscle Gain - Beginner Program',
        description: 'Build strength and muscle mass with progressive overload training',
        assignedTo: member._id,
        trainer: trainer._id,
        category: 'Muscle Gain',
        difficulty: 'Beginner',
        duration: 12, // weeks
        daysPerWeek: 5,
        goals: 'Gain 3-5 kg of lean muscle mass. Increase strength in all major lifts by 20-30%.',
        schedule: [
          {
            day: 'Day 1',
            focus: 'Chest & Triceps',
            exercises: [
              { name: 'Bench Press', sets: 4, reps: '8-10', restTime: 120, notes: 'Start with 40kg, increase weekly' },
              { name: 'Incline Dumbbell Press', sets: 3, reps: '10', restTime: 90 },
              { name: 'Cable Flyes', sets: 3, reps: '12', restTime: 60 },
              { name: 'Tricep Pushdowns', sets: 3, reps: '12', restTime: 60 },
              { name: 'Overhead Tricep Extension', sets: 3, reps: '10', restTime: 60 },
            ],
          },
          {
            day: 'Day 2',
            focus: 'Back & Biceps',
            exercises: [
              { name: 'Deadlift', sets: 4, reps: '6-8', restTime: 180, notes: 'Focus on form, start light' },
              { name: 'Lat Pulldowns', sets: 3, reps: '10', restTime: 90 },
              { name: 'Seated Cable Rows', sets: 3, reps: '12', restTime: 60 },
              { name: 'Barbell Curls', sets: 3, reps: '10', restTime: 60 },
              { name: 'Hammer Curls', sets: 3, reps: '12', restTime: 60 },
            ],
          },
          {
            day: 'Day 3',
            focus: 'Legs',
            exercises: [
              { name: 'Barbell Squats', sets: 4, reps: '8-10', restTime: 180, notes: 'King of exercises' },
              { name: 'Leg Press', sets: 3, reps: '12', restTime: 90 },
              { name: 'Romanian Deadlifts', sets: 3, reps: '10', restTime: 90 },
              { name: 'Leg Curls', sets: 3, reps: '12', restTime: 60 },
              { name: 'Standing Calf Raises', sets: 4, reps: '15', restTime: 60 },
            ],
          },
          {
            day: 'Day 4',
            focus: 'Shoulders & Abs',
            exercises: [
              { name: 'Military Press', sets: 4, reps: '8-10', restTime: 120 },
              { name: 'Lateral Raises', sets: 3, reps: '12', restTime: 60 },
              { name: 'Front Raises', sets: 3, reps: '12', restTime: 60 },
              { name: 'Face Pulls', sets: 3, reps: '15', restTime: 60 },
              { name: 'Cable Crunches', sets: 4, reps: '15', restTime: 45 },
            ],
          },
          {
            day: 'Day 5',
            focus: 'Full Body Power',
            exercises: [
              { name: 'Power Cleans', sets: 4, reps: '5', restTime: 180, notes: 'Explosive movement' },
              { name: 'Pull-ups', sets: 3, reps: '8-10', restTime: 120, notes: 'Assisted if needed' },
              { name: 'Dumbbell Thrusters', sets: 3, reps: '10', restTime: 90 },
              { name: 'Farmer Walks', sets: 3, reps: '40m', restTime: 90, notes: 'Heavy dumbbells' },
            ],
          },
        ],
        startDate: new Date(),
        status: 'Active',
        createdBy: admin._id,
      },
      {
        title: 'Flexibility & Mobility - 4 Weeks',
        description: 'Improve range of motion and prevent injuries through stretching and mobility work',
        assignedTo: member._id,
        trainer: trainer._id,
        category: 'Flexibility',
        difficulty: 'Beginner',
        duration: 4,
        daysPerWeek: 3,
        goals: 'Increase flexibility by 30%. Reduce muscle tension and improve posture.',
        schedule: [
          {
            day: 'Day 1',
            focus: 'Lower Body Flexibility',
            exercises: [
              { name: 'Hamstring Stretches', sets: 3, reps: '60 sec hold', restTime: 30 },
              { name: 'Hip Flexor Stretches', sets: 3, reps: '45 sec each side', restTime: 30 },
              { name: 'Pigeon Pose', sets: 2, reps: '90 sec each side', restTime: 30 },
              { name: 'Calf Stretches', sets: 3, reps: '45 sec each', restTime: 30 },
            ],
          },
          {
            day: 'Day 2',
            focus: 'Upper Body & Core',
            exercises: [
              { name: 'Shoulder Circles', sets: 3, reps: '20 each direction', restTime: 20 },
              { name: 'Cat-Cow Stretch', sets: 3, reps: '60 sec', restTime: 30 },
              { name: 'Child Pose', sets: 2, reps: '90 sec', restTime: 30 },
              { name: 'Seated Spinal Twist', sets: 3, reps: '45 sec each side', restTime: 30 },
            ],
          },
          {
            day: 'Day 3',
            focus: 'Full Body Flow',
            exercises: [
              { name: 'Sun Salutations', sets: 5, reps: '1 flow', restTime: 60 },
              { name: 'Downward Dog', sets: 3, reps: '60 sec', restTime: 30 },
              { name: 'Cobra Pose', sets: 3, reps: '45 sec', restTime: 30 },
              { name: 'Butterfly Stretch', sets: 2, reps: '90 sec', restTime: 30 },
            ],
          },
        ],
        startDate: new Date(),
        status: 'Active',
        createdBy: admin._id,
      },
    ];

    const createdPlans = await WorkoutPlan.insertMany(workoutPlans);
    console.log(`✅ Created ${createdPlans.length} workout plans`);

    console.log('\n🎉 Seeding completed successfully!');
    console.log('\n📋 Summary:');
    console.log(`   - ${createdSessions.length} Training Sessions`);
    console.log(`   - ${createdPlans.length} Workout Plans`);
    console.log('\n🔑 Login Credentials:');
    console.log('   Member: john@example.com / member123');
    console.log('   Trainer: trainer@gym.com / trainer123');
    console.log('   Admin: admin@gym.com / admin123');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding data:', error);
    process.exit(1);
  }
};

seedTrainingAndWorkouts();
