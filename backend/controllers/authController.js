const User = require('../models/User');
const { registerSchema, loginSchema, forgotPasswordSchema, resetPasswordSchema } = require('../utils/validationUtils');
const logger = require('../utils/logger');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');

// Add activity logging helper function
const logUserActivity = async (userId, action, details = '', req = null) => {
  try {
    const user = await User.findById(userId);
    if (!user) return;

    if (!user.activityLog) {
      user.activityLog = [];
    }

    const clientIP = req ? (req.ip || req.connection.remoteAddress || req.socket.remoteAddress) : 'Unknown';
    const userAgent = req ? (req.get('User-Agent') || 'Unknown') : 'System';

    user.activityLog.unshift({
      action,
      timestamp: new Date(),
      ipAddress: clientIP,
      userAgent,
      details
    });

    // Keep only last 100 activity entries
    if (user.activityLog.length > 100) {
      user.activityLog = user.activityLog.slice(0, 100);
    }

    await user.save();
  } catch (error) {
    logger.error('Failed to log user activity', { error: error.message, userId, action });
  }
};

// Register new user (CRUD: Create)
const registerUser = async (req, res) => {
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

    // Log user creation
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
const loginUser = async (req, res) => {
  try {
    const { error } = loginSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ message: error.details[0].message });
    }

    const { email, password } = req.body;

    // Find user by email
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      logger.error('Login failed - user not found', { email });
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    // Check if user is banned
    if (user.banned) {
      logger.warn('Banned user attempted login', { userId: user._id, email });
      return res.status(403).json({ message: 'Account is banned. Please contact administrator.' });
    }

    // Check password
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      logger.error('Login failed - invalid password', { email });
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    // Update login tracking
    const clientIP = req.ip || req.connection.remoteAddress || req.socket.remoteAddress;
    user.lastLoginAt = new Date();
    user.loginCount = (user.loginCount || 0) + 1;
    
    // Track IP addresses (keep last 10)
    if (!user.ipAddresses) {
      user.ipAddresses = [];
    }
    if (!user.ipAddresses.includes(clientIP)) {
      user.ipAddresses.unshift(clientIP);
      if (user.ipAddresses.length > 10) {
        user.ipAddresses = user.ipAddresses.slice(0, 10);
      }
    }

    // Add to activity log
    if (!user.activityLog) {
      user.activityLog = [];
    }
    user.activityLog.unshift({
      action: 'login',
      timestamp: new Date(),
      ipAddress: clientIP,
      userAgent: req.get('User-Agent') || 'Unknown',
      details: 'User logged in successfully'
    });
    
    // Keep only last 100 activity entries
    if (user.activityLog.length > 100) {
      user.activityLog = user.activityLog.slice(0, 100);
    }

    await user.save();

    // Generate JWT token
    const token = jwt.sign(
      { 
        userId: user._id, 
        email: user.email, 
        role: user.role 
      },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );

    logger.info('User logged in successfully', { 
      userId: user._id, 
      email: user.email,
      ipAddress: clientIP,
      loginCount: user.loginCount
    });

    // Return user data without password
    const userResponse = {
      _id: user._id,
      email: user.email,
      fullName: user.fullName,
      role: user.role,
      kycStatus: user.kycStatus,
      agency: user.agency
    };

    res.json({
      message: 'Login successful',
      token,
      user: userResponse
    });

  } catch (error) {
    logger.error('User login failed', { error: error.message });
    res.status(500).json({ message: 'Server error during login' });
  }
};

// Forgot password
const forgotPassword = async (req, res) => {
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
const resetPassword = async (req, res) => {
  try {
    res.json({ message: 'Password reset functionality will be implemented' });
  } catch (error) {
    logger.error('Reset password failed', { error: error.message });
    res.status(400).json({ message: error.message });
  }
};

// Get user profile
const getProfile = async (req, res) => {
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
const updateProfile = async (req, res) => {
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

    // Log activity
    await logUserActivity(req.user.userId, 'profile_updated', 'Profile information updated', req);

    logger.info('User profile updated', { userId: user._id });

    res.json({ message: 'Profile updated', user });
  } catch (error) {
    logger.error('Update profile failed', { error: error.message });
    res.status(400).json({ message: error.message });
  }
};

// Delete user (admin only)
const deleteUser = async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Admin access required' });
    }

    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Log activity
    await logUserActivity(req.user.userId, 'delete_user', `Deleted user: ${user.email}`, req);

    logger.info('User deleted by admin', { userId: req.params.id, adminId: req.user.userId });

    res.json({ message: 'User deleted' });
  } catch (error) {
    logger.error('Delete user failed', { error: error.message });
    res.status(500).json({ message: 'Server error' });
  }
};

// Get all users (admin only)
const getAllUsers = async (req, res) => {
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

// Update user role (admin only)
const updateUserRole = async (req, res) => {
  try {
    // Check if user is admin
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Admin access required' });
    }

    const { userId } = req.params;
    const { role, reason } = req.body;

    // Validate role
    const validRoles = ['admin', 'police', 'lawyer', 'judge', 'forensic_expert', 'user'];
    if (!validRoles.includes(role)) {
      return res.status(400).json({ message: 'Invalid role specified' });
    }

    // Find user to update
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Prevent admin from changing their own role
    if (userId === req.user.userId) {
      return res.status(400).json({ message: 'Cannot change your own role' });
    }

    // Store old role for logging
    const oldRole = user.role;

    // Update user role
    user.role = role;
    user.roleUpdatedAt = new Date();
    user.roleUpdatedBy = req.user.userId;
    
    // Add to role history if it doesn't exist
    if (!user.roleHistory) {
      user.roleHistory = [];
    }
    
    user.roleHistory.push({
      oldRole,
      newRole: role,
      updatedBy: req.user.userId,
      updatedAt: new Date(),
      reason: reason || 'Role updated by admin'
    });

    await user.save();

    // Log activity for both admin and target user
    await logUserActivity(req.user.userId, 'update_user_role', `Updated role for ${user.email} from ${oldRole} to ${role}`, req);
    await logUserActivity(userId, 'role_updated', `Role updated from ${oldRole} to ${role} by admin`, req);

    // Log the role change
    logger.info('User role updated by admin', { 
      userId, 
      oldRole, 
      newRole: role, 
      adminId: req.user.userId,
      reason 
    });

    // Return updated user without sensitive fields
    const updatedUser = await User.findById(userId)
      .select('-password -resetPasswordToken -resetPasswordExpires');

    res.json({
      message: 'User role updated successfully',
      user: updatedUser
    });

  } catch (error) {
    logger.error('Update user role failed', { error: error.message });
    res.status(500).json({ message: 'Server error while updating user role' });
  }
};

// Update user status (admin only)
const updateUserStatus = async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Admin access required' });
    }

    const { userId } = req.params;
    const { kycStatus, reason } = req.body;

    // Validate status
    const validStatuses = ['verified', 'pending', 'rejected', 'expired'];
    if (!validStatuses.includes(kycStatus)) {
      return res.status(400).json({ message: 'Invalid status specified' });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const oldStatus = user.kycStatus;
    user.kycStatus = kycStatus;
    user.kycUpdatedAt = new Date();
    user.kycUpdatedBy = req.user.userId;

    // Add to status history
    if (!user.statusHistory) {
      user.statusHistory = [];
    }
    
    user.statusHistory.push({
      oldStatus,
      newStatus: kycStatus,
      updatedBy: req.user.userId,
      updatedAt: new Date(),
      reason: reason || 'Status updated by admin'
    });

    await user.save();

    // Log activity
    await logUserActivity(req.user.userId, 'update_user_status', `Updated status for ${user.email} from ${oldStatus} to ${kycStatus}`, req);
    await logUserActivity(userId, 'kyc_updated', `KYC status updated from ${oldStatus} to ${kycStatus} by admin`, req);

    logger.info('User status updated by admin', { 
      userId, 
      oldStatus, 
      newStatus: kycStatus, 
      adminId: req.user.userId,
      reason 
    });

    const updatedUser = await User.findById(userId)
      .select('-password -resetPasswordToken -resetPasswordExpires');

    res.json({
      message: 'User status updated successfully',
      user: updatedUser
    });

  } catch (error) {
    logger.error('Update user status failed', { error: error.message });
    res.status(500).json({ message: 'Server error while updating user status' });
  }
};

// Ban/Unban user (admin only)
const banUser = async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Admin access required' });
    }

    const { userId } = req.params;
    const { banned, reason } = req.body;

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Prevent admin from banning themselves
    if (userId === req.user.userId) {
      return res.status(400).json({ message: 'Cannot ban yourself' });
    }

    const oldBanStatus = user.banned || false;
    user.banned = banned;
    user.banUpdatedAt = new Date();
    user.banUpdatedBy = req.user.userId;

    // Add to ban history
    if (!user.banHistory) {
      user.banHistory = [];
    }
    
    user.banHistory.push({
      oldStatus: oldBanStatus,
      newStatus: banned,
      updatedBy: req.user.userId,
      updatedAt: new Date(),
      reason: reason || (banned ? 'User banned by admin' : 'User unbanned by admin')
    });

    await user.save();

    // Log activity
    await logUserActivity(req.user.userId, 'ban_user', `${banned ? 'Banned' : 'Unbanned'} user: ${user.email}`, req);
    await logUserActivity(userId, banned ? 'account_banned' : 'account_unbanned', `Account ${banned ? 'banned' : 'unbanned'} by admin`, req);

    logger.info('User ban status updated by admin', { 
      userId, 
      oldStatus: oldBanStatus, 
      newStatus: banned, 
      adminId: req.user.userId,
      reason 
    });

    const updatedUser = await User.findById(userId)
      .select('-password -resetPasswordToken -resetPasswordExpires')
      .populate('roleHistory.updatedBy', 'fullName email')
      .populate('statusHistory.updatedBy', 'fullName email')
      .populate('banHistory.updatedBy', 'fullName email');

    res.json({
      message: `User ${banned ? 'banned' : 'unbanned'} successfully`,
      user: updatedUser
    });

  } catch (error) {
    logger.error('Ban user failed', { error: error.message });
    res.status(500).json({ message: 'Server error while updating ban status' });
  }
};

// Add admin notes to user
const addAdminNote = async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Admin access required' });
    }

    const { userId } = req.params;
    const { note } = req.body;

    if (!note || !note.trim()) {
      return res.status(400).json({ message: 'Note content is required' });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (!user.adminNotes) {
      user.adminNotes = [];
    }

    user.adminNotes.push({
      note: note.trim(),
      addedBy: req.user.userId,
      addedAt: new Date()
    });

    await user.save();

    // Log activity
    await logUserActivity(req.user.userId, 'add_admin_note', `Added note to user: ${user.email}`, req);
    await logUserActivity(userId, 'admin_note_added', 'Admin note added to account', req);

    logger.info('Admin note added to user', { 
      userId, 
      adminId: req.user.userId,
      noteLength: note.length 
    });

    const updatedUser = await User.findById(userId)
      .select('-password -resetPasswordToken -resetPasswordExpires')
      .populate('adminNotes.addedBy', 'fullName email');

    res.json({
      message: 'Admin note added successfully',
      user: updatedUser
    });

  } catch (error) {
    logger.error('Add admin note failed', { error: error.message });
    res.status(500).json({ message: 'Server error while adding admin note' });
  }
};

// Get user details by ID (admin only)
const getUserById = async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Admin access required' });
    }

    const user = await User.findById(req.params.userId)
      .select('-password -resetPasswordToken -resetPasswordExpires')
      .populate('roleHistory.updatedBy', 'fullName email')
      .populate('statusHistory.updatedBy', 'fullName email')
      .populate('banHistory.updatedBy', 'fullName email')
      .populate('adminNotes.addedBy', 'fullName email');
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Log admin activity
    await logUserActivity(req.user.userId, 'view_user_details', `Viewed details for user: ${user.email}`, req);

    res.json(user);
  } catch (error) {
    logger.error('Get user by ID failed', { error: error.message });
    res.status(500).json({ message: 'Server error' });
  }
};

// Export all functions
module.exports = {
  registerUser,
  loginUser,
  forgotPassword,
  resetPassword,
  getProfile,
  updateProfile,
  deleteUser,
  getAllUsers,
  updateUserRole,
  updateUserStatus,
  banUser,
  addAdminNote,
  getUserById,
  logUserActivity
};

