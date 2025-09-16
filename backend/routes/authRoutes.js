const express = require('express');
const router = express.Router();
const { 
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
  getUserById,
  banUser,
  addAdminNote
} = require('../controllers/authController');
const authMiddleware = require('../middlewares/authMiddleware');
const roleMiddleware = require('../middlewares/roleMiddleware');
const { rateLimitMiddleware } = require('../middlewares/rateLimitMiddleware');

// Public routes
router.post('/register', rateLimitMiddleware, registerUser);
router.post('/login', rateLimitMiddleware, loginUser);
router.post('/forgot-password', rateLimitMiddleware, forgotPassword);
router.post('/reset-password', rateLimitMiddleware, resetPassword);

// Protected routes
router.get('/profile', authMiddleware, getProfile);
router.put('/profile/:id', authMiddleware, updateProfile);

// Admin routes
router.get('/users', authMiddleware, roleMiddleware(['admin']), getAllUsers);
router.get('/users/:userId', authMiddleware, roleMiddleware(['admin']), getUserById);
router.put('/users/:userId/role', authMiddleware, roleMiddleware(['admin']), updateUserRole);
router.put('/users/:userId/status', authMiddleware, roleMiddleware(['admin']), updateUserStatus);
router.put('/users/:userId/ban', authMiddleware, roleMiddleware(['admin']), banUser);
router.post('/users/:userId/notes', authMiddleware, roleMiddleware(['admin']), addAdminNote);
router.delete('/users/:id', authMiddleware, roleMiddleware(['admin']), deleteUser);

// Add this new route for activity export
router.get('/users/:userId/activity/export', authMiddleware, roleMiddleware(['admin']), async (req, res) => {
  try {
    const user = await User.findById(req.params.userId).select('activityLog email fullName');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Convert to CSV format
    const csvData = user.activityLog.map(activity => ({
      timestamp: new Date(activity.timestamp).toISOString(),
      action: activity.action,
      category: activity.category,
      severity: activity.severity,
      details: activity.details,
      ipAddress: activity.ipAddress,
      userAgent: activity.userAgent
    }));

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="${user.email}_activity_log.csv"`);
    
    // Simple CSV generation
    const csv = [
      'Timestamp,Action,Category,Severity,Details,IP Address,User Agent',
      ...csvData.map(row => 
        `"${row.timestamp}","${row.action}","${row.category}","${row.severity}","${row.details}","${row.ipAddress}","${row.userAgent}"`
      )
    ].join('\n');

    res.send(csv);
  } catch (error) {
    console.error('Export activity error:', error);
    res.status(500).json({ message: 'Failed to export activity log' });
  }
});

module.exports = router;