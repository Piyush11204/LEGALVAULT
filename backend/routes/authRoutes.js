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
  getAllUsers 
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
router.delete('/users/:id', authMiddleware, roleMiddleware(['admin']), deleteUser);

module.exports = router;