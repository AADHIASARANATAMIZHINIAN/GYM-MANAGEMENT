import User from '../models/User.js';

// @desc    Get all users
// @route   GET /api/users
// @access  Private/Admin
export const getAllUsers = async (req, res) => {
  try {
    const { role, membershipType, isActive, search } = req.query;
    
    let query = {};
    
    // Filter by role
    if (role) {
      query.role = role;
    }
    
    // Filter by membership type
    if (membershipType) {
      query.membershipType = membershipType;
    }
    
    // Filter by active status
    if (isActive !== undefined) {
      query.isActive = isActive === 'true';
    }
    
    // Search by name or email
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
      ];
    }
    
    const users = await User.find(query).select('-password').sort({ createdAt: -1 });
    
    res.status(200).json({
      success: true,
      count: users.length,
      data: users,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Get single user
// @route   GET /api/users/:id
// @access  Private/Admin
export const getUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }
    
    res.status(200).json({
      success: true,
      data: user,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Update user
// @route   PUT /api/users/:id
// @access  Private/Admin
export const updateUser = async (req, res) => {
  try {
    const { password, ...updateData } = req.body;
    
    // If updating membership dates
    if (updateData.membershipStartDate && updateData.membershipType) {
      const startDate = new Date(updateData.membershipStartDate);
      let endDate = new Date(startDate);
      
      switch (updateData.membershipType) {
        case 'Monthly':
          endDate.setMonth(endDate.getMonth() + 1);
          break;
        case 'Quarterly':
          endDate.setMonth(endDate.getMonth() + 3);
          break;
        case 'Yearly':
          endDate.setFullYear(endDate.getFullYear() + 1);
          break;
      }
      
      updateData.membershipEndDate = endDate;
    }
    
    const user = await User.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    ).select('-password');
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }
    
    console.log(`[USER] Updated user: ${user.email} by ${req.user.email}`);
    
    res.status(200).json({
      success: true,
      message: 'User updated successfully',
      data: user,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Delete user
// @route   DELETE /api/users/:id
// @access  Private/Admin
export const deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }
    
    // Prevent deleting admin users
    if (user.role === 'Admin') {
      return res.status(403).json({
        success: false,
        message: 'Cannot delete admin users',
      });
    }
    
    await User.findByIdAndDelete(req.params.id);
    
    console.log(`[USER] Deleted user: ${user.email} by ${req.user.email}`);
    
    res.status(200).json({
      success: true,
      message: 'User deleted successfully',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Get user statistics
// @route   GET /api/users/stats
// @access  Private/Admin
export const getUserStats = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const activeMembers = await User.countDocuments({ role: 'Member', isActive: true });
    const inactiveMembers = await User.countDocuments({ role: 'Member', isActive: false });
    const admins = await User.countDocuments({ role: 'Admin' });
    
    const membershipTypes = await User.aggregate([
      { $match: { role: 'Member' } },
      { $group: { _id: '$membershipType', count: { $sum: 1 } } },
    ]);
    
    res.status(200).json({
      success: true,
      data: {
        totalUsers,
        activeMembers,
        inactiveMembers,
        admins,
        membershipTypes,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
