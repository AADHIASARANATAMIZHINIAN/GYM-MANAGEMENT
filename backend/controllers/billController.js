import Bill from '../models/Bill.js';
import User from '../models/User.js';

// @desc    Create new bill
// @route   POST /api/bills
// @access  Private/Admin
export const createBill = async (req, res) => {
  try {
    const { userId, amount, billType, description, dueDate, month, year, paymentMethod, notes } = req.body;
    
    // Check if user exists
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }
    
    const bill = await Bill.create({
      user: userId,
      amount,
      billType,
      description,
      dueDate,
      month,
      year,
      paymentMethod,
      notes,
      createdBy: req.user._id,
    });
    
    await bill.populate('user', 'name email');
    
    console.log(`[BILL] Created bill ${bill.billNumber} for user ${user.email} by ${req.user.email}`);
    
    res.status(201).json({
      success: true,
      message: 'Bill created successfully',
      data: bill,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Get all bills
// @route   GET /api/bills
// @access  Private/Admin
export const getAllBills = async (req, res) => {
  try {
    const { status, billType, userId, startDate, endDate } = req.query;
    
    let query = {};
    
    if (status) {
      query.status = status;
    }
    
    if (billType) {
      query.billType = billType;
    }
    
    if (userId) {
      query.user = userId;
    }
    
    if (startDate || endDate) {
      query.createdAt = {};
      if (startDate) query.createdAt.$gte = new Date(startDate);
      if (endDate) query.createdAt.$lte = new Date(endDate);
    }
    
    const bills = await Bill.find(query)
      .populate('user', 'name email phone membershipType')
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 });
    
    res.status(200).json({
      success: true,
      count: bills.length,
      data: bills,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Get my bills
// @route   GET /api/bills/my-bills
// @access  Private/Member
export const getMyBills = async (req, res) => {
  try {
    const bills = await Bill.find({ user: req.user._id })
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 });
    
    res.status(200).json({
      success: true,
      count: bills.length,
      data: bills,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Get single bill
// @route   GET /api/bills/:id
// @access  Private
export const getBill = async (req, res) => {
  try {
    const bill = await Bill.findById(req.params.id)
      .populate('user', 'name email phone address')
      .populate('createdBy', 'name email');
    
    if (!bill) {
      return res.status(404).json({
        success: false,
        message: 'Bill not found',
      });
    }
    
    // Members can only view their own bills
    if (req.user.role === 'Member' && bill.user._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view this bill',
      });
    }
    
    res.status(200).json({
      success: true,
      data: bill,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Update bill
// @route   PUT /api/bills/:id
// @access  Private/Admin
export const updateBill = async (req, res) => {
  try {
    let bill = await Bill.findById(req.params.id);
    
    if (!bill) {
      return res.status(404).json({
        success: false,
        message: 'Bill not found',
      });
    }
    
    // If marking as paid, set paid date
    if (req.body.status === 'Paid' && !bill.paidDate) {
      req.body.paidDate = new Date();
    }
    
    bill = await Bill.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    }).populate('user', 'name email');
    
    console.log(`[BILL] Updated bill ${bill.billNumber} by ${req.user.email}`);
    
    res.status(200).json({
      success: true,
      message: 'Bill updated successfully',
      data: bill,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Delete bill
// @route   DELETE /api/bills/:id
// @access  Private/Admin
export const deleteBill = async (req, res) => {
  try {
    const bill = await Bill.findById(req.params.id);
    
    if (!bill) {
      return res.status(404).json({
        success: false,
        message: 'Bill not found',
      });
    }
    
    await Bill.findByIdAndDelete(req.params.id);
    
    console.log(`[BILL] Deleted bill ${bill.billNumber} by ${req.user.email}`);
    
    res.status(200).json({
      success: true,
      message: 'Bill deleted successfully',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Get bill statistics
// @route   GET /api/bills/stats
// @access  Private/Admin
export const getBillStats = async (req, res) => {
  try {
    const totalBills = await Bill.countDocuments();
    const paidBills = await Bill.countDocuments({ status: 'Paid' });
    const pendingBills = await Bill.countDocuments({ status: 'Pending' });
    const overdueBills = await Bill.countDocuments({ status: 'Overdue' });
    
    const totalRevenue = await Bill.aggregate([
      { $match: { status: 'Paid' } },
      { $group: { _id: null, total: { $sum: '$amount' } } },
    ]);
    
    const revenueByType = await Bill.aggregate([
      { $match: { status: 'Paid' } },
      { $group: { _id: '$billType', total: { $sum: '$amount' }, count: { $sum: 1 } } },
    ]);
    
    res.status(200).json({
      success: true,
      data: {
        totalBills,
        paidBills,
        pendingBills,
        overdueBills,
        totalRevenue: totalRevenue[0]?.total || 0,
        revenueByType,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
