const User = require('../models/User');
const { registerSchema, loginSchema, forgotPasswordSchema, resetPasswordSchema } = require('../utils/validationUtils');
const logger = require('../utils/logger');
const jwt = require('jsonwebtoken');

// Register new user (CRUD: Create)
exports.registerUser = async (req, res) => {
  try {
    const { error, value } = registerSchema.validate(req.body);
    if (error) {
      console.log('Validation error:', error.details[0].message);
      return res.status(400).json({ message: error.details[0].message });
    }

    const { email, password, phone, role = 'user', agency, fullName } = value;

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
      fullName,
      kycStatus: 'verified', // Auto-verify for development
    });
    await user.save();

    // Log user creation (removed blockchain dependency for now)
    console.log('User registered successfully:', { userId: user._id, email, role });
    logger.info('User registered successfully', { userId: user._id, email, role });

    res.status(201).json({
      message: 'User registered successfully!',
      userId: user._id,
    });
  } catch (error) {
    console.error('Registration error:', error);
    logger.error('User registration failed', { error: error.message });
    res.status(400).json({ message: error.message });
  }
};

// Login user (CRUD: Read)
exports.loginUser = async (req, res) => {
  try {
    const { error, value } = loginSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ message: error.details[0].message });
    }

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

    // Generate JWT (extended for development)
    const token = jwt.sign(
      { userId: user._id, role: user.role, kycStatus: user.kycStatus },
      process.env.JWT_SECRET || 'your-secret-key',
      { expiresIn: '24h' }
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
        agency: user.agency,
      },
    });
  } catch (error) {
    logger.error('User login failed', { error: error.message });
    res.status(400).json({ message: error.message });
  }
};

// Forgot password
exports.forgotPassword = async (req, res) => {
  try {
    const { error, value } = forgotPasswordSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ message: error.details[0].message });
    }

    const { email } = value;

    // Find user
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // For development, just return success
    res.json({ message: 'Password reset functionality will be implemented' });
  } catch (error) {
    logger.error('Forgot password failed', { error: error.message });
    res.status(500).json({ message: 'Server error' });
  }
};

// Reset password
exports.resetPassword = async (req, res) => {
  try {
    res.json({ message: 'Password reset functionality will be implemented' });
  } catch (error) {
    logger.error('Reset password failed', { error: error.message });
    res.status(400).json({ message: error.message });
  }
};

// Get user profile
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

// Update user profile
exports.updateProfile = async (req, res) => {
  try {
    const updates = req.body;
    const allowedUpdates = ['fullName', 'agency', 'phone'];
    
    // Filter updates
    const updateFields = {};
    Object.keys(updates).forEach(key => {
      if (allowedUpdates.includes(key)) {
        updateFields[key] = updates[key];
      }
    });

    const user = await User.findByIdAndUpdate(req.user.userId, updateFields, { new: true, runValidators: true })
      .select('-password -resetPasswordToken -resetPasswordExpires');

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    logger.info('User profile updated', { userId: user._id });

    res.json({ message: 'Profile updated', user });
  } catch (error) {
    logger.error('Update profile failed', { error: error.message });
    res.status(400).json({ message: error.message });
  }
};

// Delete user (admin only)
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

// Get all users (admin only)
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

