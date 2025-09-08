const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    lowercase: true,
    match: [/^[\w-\.]+@([\w-]+\.)+[\w-]{2,4}$/, 'Please enter a valid email'],
  },
  password: {
    type: String,
    required: true,
    minlength: 8,
  },
  fullName: {
    type: String,
    required: false, // Populated after KYC verification
  },
  dob: {
    type: Date,
    required: false, // Populated after KYC
  },
  gender: {
    type: String,
    enum: ['M', 'F', 'O'],
    required: false, // Populated after KYC
  },
  address: {
    line1: String,
    line2: String,
    city: String,
    state: String,
    pinCode: String,
  },
  phone: {
    type: String,
    required: true,
    match: [/^\d{10}$/, 'Please enter a valid 10-digit phone number'],
  },
  aadhaarHash: {
    type: String, // Hashed Aadhaar number (SHA-256)
    required: false,
  },
  panNumber: {
    type: String, // Encrypted if stored
    required: false,
  },
  kycStatus: {
    type: String,
    enum: ['pending', 'verified', 'rejected', 'expired'],
    default: 'pending',
  },
  kycVerifiedAt: {
    type: Date,
  },
  kycExpiry: {
    type: Date,
  },
  resetPasswordToken: {
    type: String, // Hashed token for password reset
  },
  resetPasswordExpires: {
    type: Date,
  },
  role: {
    type: String,
    enum: ['user', 'admin', 'police', 'lawyer', 'judge', 'forensic_expert'], // Updated to match frontend
    default: 'user', // Default role
    required: true,
  },
  agency: {
    type: String, // e.g., police department
  },
  profilePhotoPublicId: {
    type: String, // Cloudinary public_id for profile photo
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

// Pre-save hook to hash password
userSchema.pre('save', async function (next) {
  if (this.isModified('password')) {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
  }
  this.updatedAt = Date.now();
  next();
});

// Method to compare passwords
userSchema.methods.comparePassword = async function (candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('User', userSchema);

