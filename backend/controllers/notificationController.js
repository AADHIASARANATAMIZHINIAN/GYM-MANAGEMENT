import Notification from '../models/Notification.js';

// @desc    Create notification
// @route   POST /api/notifications
// @access  Private/Admin
export const createNotification = async (req, res) => {
  try {
    const { title, message, type, priority, targetAudience, specificUsers, expiryDate } = req.body;
    
    const notification = await Notification.create({
      title,
      message,
      type,
      priority,
      targetAudience,
      specificUsers,
      expiryDate,
      createdBy: req.user._id,
    });
    
    await notification.populate('createdBy', 'name email');
    
    console.log(`[NOTIFICATION] Created notification "${title}" by ${req.user.email}`);
    
    res.status(201).json({
      success: true,
      message: 'Notification created successfully',
      data: notification,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Get all notifications
// @route   GET /api/notifications
// @access  Private/Admin
export const getAllNotifications = async (req, res) => {
  try {
    const { type, priority, isActive } = req.query;
    
    let query = {};
    
    if (type) {
      query.type = type;
    }
    
    if (priority) {
      query.priority = priority;
    }
    
    if (isActive !== undefined) {
      query.isActive = isActive === 'true';
    }
    
    const notifications = await Notification.find(query)
      .populate('createdBy', 'name email')
      .populate('specificUsers', 'name email')
      .sort({ createdAt: -1 });
    
    res.status(200).json({
      success: true,
      count: notifications.length,
      data: notifications,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Get my notifications
// @route   GET /api/notifications/my-notifications
// @access  Private
export const getMyNotifications = async (req, res) => {
  try {
    const userId = req.user._id;
    const userRole = req.user.role;
    
    let query = {
      isActive: true,
      scheduledFor: { $lte: new Date() }, // Only show notifications that are scheduled for now or past
      $and: [
        {
          $or: [
            { targetAudience: 'All' },
            { targetAudience: userRole + 's' }, // 'Members' or 'Admins'
            { specificUsers: userId },
          ],
        },
        {
          $or: [
            { expiryDate: { $exists: false } },
            { expiryDate: { $gt: new Date() } },
          ],
        },
      ],
    };
    
    const notifications = await Notification.find(query)
      .populate('createdBy', 'name email')
      .sort({ scheduledFor: -1, priority: -1, createdAt: -1 });
    
    // Mark which ones are read by this user
    const notificationsWithReadStatus = notifications.map(notification => {
      const isRead = notification.isReadBy(userId);
      return {
        ...notification.toObject(),
        isRead,
      };
    });
    
    res.status(200).json({
      success: true,
      count: notificationsWithReadStatus.length,
      data: notificationsWithReadStatus,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Get single notification
// @route   GET /api/notifications/:id
// @access  Private
export const getNotification = async (req, res) => {
  try {
    const notification = await Notification.findById(req.params.id)
      .populate('createdBy', 'name email')
      .populate('specificUsers', 'name email');
    
    if (!notification) {
      return res.status(404).json({
        success: false,
        message: 'Notification not found',
      });
    }
    
    res.status(200).json({
      success: true,
      data: notification,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Mark notification as read
// @route   PUT /api/notifications/:id/read
// @access  Private
export const markAsRead = async (req, res) => {
  try {
    const notification = await Notification.findById(req.params.id);
    
    if (!notification) {
      return res.status(404).json({
        success: false,
        message: 'Notification not found',
      });
    }
    
    // Check if already read
    if (!notification.isReadBy(req.user._id)) {
      notification.readBy.push({
        user: req.user._id,
        readAt: new Date(),
      });
      await notification.save();
    }
    
    res.status(200).json({
      success: true,
      message: 'Notification marked as read',
      data: notification,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Update notification
// @route   PUT /api/notifications/:id
// @access  Private/Admin
export const updateNotification = async (req, res) => {
  try {
    let notification = await Notification.findById(req.params.id);
    
    if (!notification) {
      return res.status(404).json({
        success: false,
        message: 'Notification not found',
      });
    }
    
    notification = await Notification.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    }).populate('createdBy', 'name email');
    
    console.log(`[NOTIFICATION] Updated notification "${notification.title}" by ${req.user.email}`);
    
    res.status(200).json({
      success: true,
      message: 'Notification updated successfully',
      data: notification,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Delete notification
// @route   DELETE /api/notifications/:id
// @access  Private/Admin
export const deleteNotification = async (req, res) => {
  try {
    const notification = await Notification.findById(req.params.id);
    
    if (!notification) {
      return res.status(404).json({
        success: false,
        message: 'Notification not found',
      });
    }
    
    await Notification.findByIdAndDelete(req.params.id);
    
    console.log(`[NOTIFICATION] Deleted notification "${notification.title}" by ${req.user.email}`);
    
    res.status(200).json({
      success: true,
      message: 'Notification deleted successfully',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
