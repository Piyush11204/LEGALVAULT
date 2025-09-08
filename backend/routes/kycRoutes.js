const express = require('express');
const router = express.Router();
const { 
  generateKycOtp, 
  verifyKycOtp, 
  getAllKycRequests, 
  updateKycStatus 
} = require('../controllers/kycController');
const authMiddleware = require('../middlewares/authMiddleware');
const roleMiddleware = require('../middlewares/roleMiddleware');
const { rateLimitMiddleware } = require('../middlewares/rateLimitMiddleware');

// User KYC routes
router.post('/generate-otp', 
  authMiddleware, 
  rateLimitMiddleware,
  generateKycOtp
);

router.post('/verify-otp', 
  authMiddleware, 
  rateLimitMiddleware,
  verifyKycOtp
);

// Admin KYC routes
router.get('/requests', 
  authMiddleware, 
  roleMiddleware(['admin']), 
  getAllKycRequests
);

router.put('/status', 
  authMiddleware, 
  roleMiddleware(['admin']), 
  updateKycStatus
);

module.exports = router;
