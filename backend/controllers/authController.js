const User = require('../models/User');
const { generateHash, generateUserHash } = require('../utils/hashUtils');
const { encryptData } = require('../utils/encryptionUtils');
const { registerSchema, loginSchema, forgotPasswordSchema, resetPasswordSchema } = require('../utils/validationUtils');
const { sendPasswordResetEmail } = require('../services/notificationService');
const { logCustodyAction } = require('../services/blockchainService');
const logger = require('../utils/logger');
const jwt = require('jsonwebtoken');

// Register new user (CRUD: Create)
exports.registerUser = async (req, res) => {
  try {
    const { error, value } = registerSchema.validate(req.body);
    if (error) throw new Error(error.details[0].message);

    const { email, password, phone, role, agency } = value;

    // Check if user exists
    let user = await User.findOne({ email });
    if (user) {
      return res.status(400).json({ message: 'User already exists' });
    }

    // Create new user
    user = new User({
      email,
      password,
      phone,
      role,
      agency,
      kycStatus: 'pending', // Requires KYC verification
    });
    await user.save();

    // Log user creation (admin audit)
    const userHash = generateUserHash(email, ''); // No Aadhaar yet
    await logCustodyAction('user_creation', 'create', userHash);

    logger.info('User registered successfully', { userId: user._id, email });

    res.status(201).json({
      message: 'User registered. KYC verification required.',
      userId: user._id,
    });
  } catch (error) {
    logger.error('User registration failed', { error: error.message });
    res.status(400).json({ message: error.message });
  }
};

// Login user (CRUD: Read)
exports.loginUser = async (req, res) => {
  try {
    const { error, value } = loginSchema.validate(req.body);
    if (error) throw new Error(error.details[0].message);

    const { email, password } = value;

    // Find user
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // Check password
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // Check KYC status
    if (user.kycStatus !== 'verified') {
      return res.status(403).json({ message: 'KYC verification required' });
    }

    // Generate JWT
    const token = jwt.sign(
      { userId: user._id, role: user.role, kycStatus: user.kycStatus },
      process.env.JWT_SECRET,
      { expiresIn: '15m' }
    );

    logger.info('User logged in successfully', { userId: user._id, email });

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        email: user.email,
        role: user.role,
        kycStatus: user.kycStatus,
        fullName: user.fullName,
      },
    });
  } catch (error) {
    logger.error('User login failed', { error: error.message });
    res.status(400).json({ message: error.message });
  }
};

// Forgot password (Admin can view requests)
exports.forgotPassword = async (req, res) => {
  try {
    const { error, value } = forgotPasswordSchema.validate(req.body);
    if (error) throw new Error(error.details[0].message);

    const { email } = value;

    // Find user
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Generate reset token
    const crypto = require('crypto');
    const token = crypto.randomBytes(20).toString('hex');
    user.resetPasswordToken = generateHash(token);
    user.resetPasswordExpires = Date.now() + 3600000; // 1 hour
    await user.save();

    // Send email
    await sendPasswordResetEmail(email, token);

    logger.info('Password reset email sent', { email });

    res.json({ message: 'Password reset email sent' });
  } catch (error) {
    logger.error('Forgot password failed', { error: error.message });
    res.status(500).json({ message: 'Server error' });
  }
};

// Reset password (CRUD: Update)
exports.resetPassword = async (req, res) => {
  try {
    const { error, value } = resetPasswordSchema.validate(req.body);
    if (error) throw new Error(error.details[0].message);

    const { token, newPassword } = value;

    const hashedToken = generateHash(token);
    const user = await User.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpires: { $gt: Date.now() },
    });

    if (!user) {
      return res.status(400).json({ message: 'Invalid or expired token' });
    }

    // Update password
    user.password = newPassword; // Will be hashed in pre-save hook
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();

    logger.info('Password reset successful', { userId: user._id });

    res.json({ message: 'Password reset successful' });
  } catch (error) {
    logger.error('Reset password failed', { error: error.message });
    res.status(400).json({ message: error.message });
  }
};

// Get user profile (CRUD: Read)
exports.getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.userId).select('-password -resetPasswordToken -resetPasswordExpires');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json(user);
  } catch (error) {
    logger.error('Get profile failed', { error: error.message });
    res.status(500).json({ message: 'Server error' });
  }
};

// Update user profile (CRUD: Update, admin can update others)
exports.updateProfile = async (req, res) => {
  try {
    const updates = req.body;
    const allowedUpdates = ['agency', 'profilePhotoPublicId']; // Non-sensitive fields
    const isAdmin = req.user.role === 'admin';

    if (!isAdmin) {
      // Only allow own updates
      if (req.params.id && req.params.id !== req.user.userId.toString()) {
        return res.status(403).json({ message: 'Unauthorized' });
      }
      allowedUpdates.push('agency'); // Users can update agency
    } else {
      // Admin can update any user
      allowedUpdates.push('role', 'kycStatus'); // Admin can change role/KYC
    }

    // Filter updates
    const updateFields = {};
    Object.keys(updates).forEach(key => {
      if (allowedUpdates.includes(key)) {
        updateFields[key] = updates[key];
      }
    });

    const userId = isAdmin ? req.params.id : req.user.userId;
    const user = await User.findByIdAndUpdate(userId, updateFields, { new: true, runValidators: true })
      .select('-password -resetPasswordToken -resetPasswordExpires');

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    logger.info('User profile updated', { userId: user._id, role: req.user.role });

    res.json({ message: 'Profile updated', user });
  } catch (error) {
    logger.error('Update profile failed', { error: error.message });
    res.status(400).json({ message: error.message });
  }
};

// Delete user (CRUD: Delete, admin only)
exports.deleteUser = async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Admin access required' });
    }

    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    logger.info('User deleted by admin', { userId: req.params.id, adminId: req.user.userId });

    res.json({ message: 'User deleted' });
  } catch (error) {
    logger.error('Delete user failed', { error: error.message });
    res.status(500).json({ message: 'Server error' });
  }
};

// Get all users (Admin CRUD: Read)
exports.getAllUsers = async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Admin access required' });
    }

    const { page = 1, limit = 10, kycStatus } = req.query;
    const filter = kycStatus ? { kycStatus } : {};
    const users = await User.find(filter)
      .select('-password -resetPasswordToken -resetPasswordExpires')
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ createdAt: -1 });

    const total = await User.countDocuments(filter);

    logger.info('Admin fetched all users', { page, limit, total });

    res.json({
      users,
      currentPage: page,
      totalPages: Math.ceil(total / limit),
      total,
    });
  } catch (error) {
    logger.error('Get all users failed', { error: error.message });
    res.status(500).json({ message: 'Server error' });
  }
};

