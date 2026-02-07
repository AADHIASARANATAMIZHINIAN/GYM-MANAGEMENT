import TrainingSession from '../models/TrainingSession.js';
import User from '../models/User.js';
import Notification from '../models/Notification.js';

// @desc    Create training session
// @route   POST /api/training
// @access  Private/Admin
export const createTrainingSession = async (req, res) => {
  try {
    const session = await TrainingSession.create({
      ...req.body,
      createdBy: req.user._id,
    });

    await session.populate('trainer', 'name email trainerInfo');

    console.log(`[TRAINING] Created session "${session.title}" by ${req.user.email}`);

    res.status(201).json({
      success: true,
      message: 'Training session created successfully',
      data: session,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Get all training sessions
// @route   GET /api/training
// @access  Private
export const getAllTrainingSessions = async (req, res) => {
  try {
    const { sessionType, status, date, trainerId } = req.query;

    let query = {};

    if (sessionType) query.sessionType = sessionType;
    if (status) query.status = status;
    if (trainerId) query.trainer = trainerId;

    if (date) {
      const searchDate = new Date(date);
      const nextDay = new Date(searchDate);
      nextDay.setDate(nextDay.getDate() + 1);

      query['schedule.date'] = {
        $gte: searchDate,
        $lt: nextDay,
      };
    }

    const sessions = await TrainingSession.find(query)
      .populate('trainer', 'name email trainerInfo')
      .populate('bookings.member', 'name email phone')
      .sort({ 'schedule.date': 1, 'schedule.startTime': 1 });

    res.status(200).json({
      success: true,
      count: sessions.length,
      data: sessions,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Get upcoming sessions
// @route   GET /api/training/upcoming
// @access  Private
export const getUpcomingSessions = async (req, res) => {
  try {
    const sessions = await TrainingSession.find({
      'schedule.date': { $gte: new Date() },
      status: 'Scheduled',
    })
      .populate('trainer', 'name email trainerInfo')
      .populate('bookings.member', 'name email')
      .sort({ 'schedule.date': 1, 'schedule.startTime': 1 })
      .limit(20);

    res.status(200).json({
      success: true,
      count: sessions.length,
      data: sessions,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Book training session
// @route   POST /api/training/:id/book
// @access  Private/Member
export const bookTrainingSession = async (req, res) => {
  try {
    const session = await TrainingSession.findById(req.params.id);

    if (!session) {
      return res.status(404).json({
        success: false,
        message: 'Training session not found',
      });
    }

    // Check if session is full
    if (session.isFull()) {
      return res.status(400).json({
        success: false,
        message: 'This session is fully booked',
      });
    }

    // Check if user already booked
    if (session.isUserBooked(req.user._id)) {
      return res.status(400).json({
        success: false,
        message: 'You have already booked this session',
      });
    }

    // Add booking
    session.bookings.push({
      member: req.user._id,
      status: 'Confirmed',
    });

    await session.save();
    await session.populate('trainer', 'name email');

    // Create notification for training start reminder
    const sessionDate = new Date(session.schedule.date);
    const sessionTime = session.schedule.startTime;
    const [hours, minutes] = sessionTime.split(':');
    sessionDate.setHours(parseInt(hours), parseInt(minutes), 0, 0);

    await Notification.create({
      title: '🏋️ Training Session Starting Soon!',
      message: `Your ${session.title} session with ${session.trainer.name} starts at ${sessionTime}. Get ready!`,
      type: 'Schedule Update',
      priority: 'High',
      targetAudience: 'Specific',
      specificUsers: [req.user._id],
      scheduledFor: new Date(sessionDate.getTime() - 30 * 60000), // 30 min before
    });

    console.log(`[TRAINING] User ${req.user.email} booked session ${session.title}`);

    res.status(200).json({
      success: true,
      message: 'Session booked successfully',
      data: session,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Cancel booking
// @route   PUT /api/training/:id/cancel
// @access  Private/Member
export const cancelBooking = async (req, res) => {
  try {
    const session = await TrainingSession.findById(req.params.id);

    if (!session) {
      return res.status(404).json({
        success: false,
        message: 'Training session not found',
      });
    }

    const booking = session.bookings.find(
      b => b.member.toString() === req.user._id.toString() && b.status === 'Confirmed'
    );

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'No active booking found',
      });
    }

    booking.status = 'Cancelled';
    await session.save();

    console.log(`[TRAINING] User ${req.user.email} cancelled booking for ${session.title}`);

    res.status(200).json({
      success: true,
      message: 'Booking cancelled successfully',
      data: session,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Get my bookings
// @route   GET /api/training/my-bookings
// @access  Private/Member
export const getMyBookings = async (req, res) => {
  try {
    const sessions = await TrainingSession.find({
      'bookings.member': req.user._id,
      'bookings.status': { $in: ['Confirmed', 'Completed'] },
    })
      .populate('trainer', 'name email trainerInfo')
      .sort({ 'schedule.date': -1 });

    res.status(200).json({
      success: true,
      count: sessions.length,
      data: sessions,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Update training session
// @route   PUT /api/training/:id
// @access  Private/Admin
export const updateTrainingSession = async (req, res) => {
  try {
    const session = await TrainingSession.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    ).populate('trainer', 'name email');

    if (!session) {
      return res.status(404).json({
        success: false,
        message: 'Training session not found',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Session updated successfully',
      data: session,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Delete training session
// @route   DELETE /api/training/:id
// @access  Private/Admin
export const deleteTrainingSession = async (req, res) => {
  try {
    const session = await TrainingSession.findByIdAndDelete(req.params.id);

    if (!session) {
      return res.status(404).json({
        success: false,
        message: 'Training session not found',
      });
    }

    console.log(`[TRAINING] Deleted session "${session.title}" by ${req.user.email}`);

    res.status(200).json({
      success: true,
      message: 'Session deleted successfully',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Mark attendance
// @route   PUT /api/training/:id/attendance
// @access  Private/Admin/Trainer
export const markAttendance = async (req, res) => {
  try {
    const { memberId, attended } = req.body;
    const session = await TrainingSession.findById(req.params.id);

    if (!session) {
      return res.status(404).json({
        success: false,
        message: 'Session not found',
      });
    }

    const booking = session.bookings.find(
      b => b.member.toString() === memberId
    );

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found',
      });
    }

    booking.attended = attended;
    booking.status = 'Completed';
    await session.save();

    res.status(200).json({
      success: true,
      message: 'Attendance marked successfully',
      data: session,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
