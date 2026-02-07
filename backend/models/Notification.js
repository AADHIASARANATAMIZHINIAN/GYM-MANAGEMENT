import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Please provide notification title'],
      trim: true,
      maxlength: [100, 'Title cannot exceed 100 characters'],
    },
    message: {
      type: String,
      required: [true, 'Please provide notification message'],
      trim: true,
    },
    type: {
      type: String,
      enum: ['General', 'Fee Reminder', 'Schedule Update', 'Promotion', 'Alert'],
      default: 'General',
    },
    priority: {
      type: String,
      enum: ['Low', 'Medium', 'High', 'Urgent'],
      default: 'Medium',
    },
    targetAudience: {
      type: String,
      enum: ['All', 'Members', 'Admins', 'Specific'],
      default: 'All',
    },
    specificUsers: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    }],
    isActive: {
      type: Boolean,
      default: true,
    },
    expiryDate: {
      type: Date,
    },
    scheduledFor: {
      type: Date,
      default: Date.now,
    },
    readBy: [{
      user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
      readAt: {
        type: Date,
        default: Date.now,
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

// Check if notification is expired
notificationSchema.methods.isExpired = function () {
  if (!this.expiryDate) return false;
  return new Date() > new Date(this.expiryDate);
};

// Check if user has read the notification
notificationSchema.methods.isReadBy = function (userId) {
  return this.readBy.some(read => read.user.toString() === userId.toString());
};

const Notification = mongoose.model('Notification', notificationSchema);

export default Notification;
