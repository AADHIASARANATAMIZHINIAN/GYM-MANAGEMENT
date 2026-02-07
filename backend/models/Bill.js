import mongoose from 'mongoose';

const billSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Bill must belong to a user'],
    },
    billNumber: {
      type: String,
      required: true,
      unique: true,
    },
    amount: {
      type: Number,
      required: [true, 'Please provide bill amount'],
      min: [0, 'Amount cannot be negative'],
    },
    currency: {
      type: String,
      default: 'INR',
    },
    billType: {
      type: String,
      enum: ['Membership Fee', 'Personal Training', 'Supplement', 'Other'],
      required: true,
    },
    description: {
      type: String,
      trim: true,
    },
    dueDate: {
      type: Date,
      required: true,
    },
    paidDate: {
      type: Date,
    },
    status: {
      type: String,
      enum: ['Pending', 'Paid', 'Overdue', 'Cancelled'],
      default: 'Pending',
    },
    paymentMethod: {
      type: String,
      enum: ['Cash', 'Card', 'UPI', 'Bank Transfer', 'None'],
      default: 'None',
    },
    month: {
      type: String, // e.g., "January 2026"
    },
    year: {
      type: Number,
    },
    notes: {
      type: String,
      trim: true,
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

// Generate bill number automatically
billSchema.pre('save', async function (next) {
  if (this.isNew && !this.billNumber) {
    const year = new Date().getFullYear();
    const month = String(new Date().getMonth() + 1).padStart(2, '0');
    const count = await mongoose.model('Bill').countDocuments();
    this.billNumber = `BILL-${year}${month}-${String(count + 1).padStart(4, '0')}`;
  }
  next();
});

// Update status based on due date (real-time check)
billSchema.pre('save', function (next) {
  if (this.status === 'Pending' && new Date() > new Date(this.dueDate)) {
    this.status = 'Overdue';
  }
  next();
});

// Method to check and update overdue status in real-time
billSchema.methods.checkOverdueStatus = function() {
  if (this.status === 'Pending' && new Date() > new Date(this.dueDate)) {
    this.status = 'Overdue';
    return true;
  }
  return false;
};

// Get days until due or days overdue
billSchema.methods.getDaysToDue = function() {
  const today = new Date();
  const due = new Date(this.dueDate);
  const diffTime = due - today;
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays;
};

const Bill = mongoose.model('Bill', billSchema);

export default Bill;
