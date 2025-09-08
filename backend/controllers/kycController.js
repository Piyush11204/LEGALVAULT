const User = require('../models/User');
const { kycSchema } = require('../utils/validationUtils');
const { generateKycOtp, verifyKycOtp } = require('../services/kycService');
const { logCustodyAction } = require('../services/blockchainService');
const { generateAadhaarHash, generateHash } = require('../utils/hashUtils');
const { encryptData } = require('../utils/encryptionUtils');
const { sendKycStatusEmail } = require('../services/notificationService');
const logger = require('../utils/logger');

// Generate KYC OTP
exports.generateKycOtp = async (req, res) => {
  try {
    const { error, value } = kycSchema.validate(req.body);
    if (error) throw new Error(error.details[0].message);

    const { aadhaarNumber, phone } = value;
    const userId = req.user.userId;

    // Find user
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (user.kycStatus === 'verified') {
      return res.status(400).json({ message: 'KYC already verified' });
    }

    // Generate OTP via Sandbox API
    const { transactionId } = await generateKycOtp(aadhaarNumber, phone);

    // Store transaction ID in user (temporary, expires in 5 min)
    user.tempTransactionId = transactionId;
    user.tempTransactionExpires = Date.now() + 300000; // 5 minutes
    await user.save();

    logger.info('KYC OTP generated', { userId, transactionId });

    res.json({ message: 'OTP sent to phone', transactionId });
  } catch (error) {
    logger.error('KYC OTP generation failed', { error: error.message });
    res.status(400).json({ message: error.message });
  }
};

// Verify KYC OTP
exports.verifyKycOtp = async (req, res) => {
  try {
    const { transactionId, otp } = req.body;
    const userId = req.user.userId;

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (user.kycStatus === 'verified') {
      return res.status(400).json({ message: 'KYC already verified' });
    }

    // Check transaction expiry
    if (user.tempTransactionExpires < Date.now()) {
      return res.status(400).json({ message: 'OTP expired' });
    }

    if (user.tempTransactionId !== transactionId) {
      return res.status(400).json({ message: 'Invalid transaction ID' });
    }

    // Verify OTP via Sandbox API
    const { aadhaarHash, verifiedDetails } = await verifyKycOtp(transactionId, otp, user.aadhaarNumber || ''); // aadhaarNumber from initial input

    // Update user with verified details
    user.fullName = verifiedDetails.name;
    user.dob = new Date(verifiedDetails.dob);
    user.gender = verifiedDetails.gender;
    user.address = verifiedDetails.address;
    user.aadhaarHash = aadhaarHash;
    user.kycStatus = 'verified';
    user.kycVerifiedAt = new Date();
    user.kycExpiry = new Date(Date.now() + 365 * 24 * 60 * 60 * 1000); // 1 year
    user.tempTransactionId = undefined;
    user.tempTransactionExpires = undefined;
    await user.save();

    // Log to blockchain
    await logCustodyAction('user_kyc', 'kyc_verify', aadhaarHash);

    // Send confirmation email
    await sendKycStatusEmail(user.email, 'verified', 'Your KYC has been successfully verified.');

    logger.info('KYC verified successfully', { userId, kycStatus: 'verified' });

    res.json({
      message: 'KYC verified successfully',
      user: {
        fullName: user.fullName,
        kycStatus: user.kycStatus,
        kycExpiry: user.kycExpiry,
      },
    });
  } catch (error) {
    logger.error('KYC OTP verification failed', { error: error.message });
    res.status(400).json({ message: error.message });
  }
};

// Admin: Get all KYC requests (CRUD: Read)
exports.getAllKycRequests = async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Admin access required' });
    }

    const { page = 1, limit = 10, status } = req.query;
    const filter = status ? { kycStatus: status } : { kycStatus: { $ne: 'verified' } };
    const users = await User.find(filter)
      .select('email phone kycStatus kycVerifiedAt aadhaarHash createdAt')
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ createdAt: -1 });

    const total = await User.countDocuments(filter);

    logger.info('Admin fetched KYC requests', { page, limit, total });

    res.json({
      kycRequests: users,
      currentPage: page,
      totalPages: Math.ceil(total / limit),
      total,
    });
  } catch (error) {
    logger.error('Get KYC requests failed', { error: error.message });
    res.status(500).json({ message: 'Server error' });
  }
};

// Admin: Approve/Reject KYC (CRUD: Update)
exports.updateKycStatus = async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Admin access required' });
    }

    const { userId, status, reason } = req.body;
    const allowedStatuses = ['verified', 'rejected'];
    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (user.kycStatus === 'verified') {
      return res.status(400).json({ message: 'KYC already verified' });
    }

    // Update status
    user.kycStatus = status;
    if (status === 'verified') {
      user.kycVerifiedAt = new Date();
      user.kycExpiry = new Date(Date.now() + 365 * 24 * 60 * 60 * 1000);
    } else {
      user.kycStatus = 'rejected';
    }
    await user.save();

    // Log action
    const userHash = user.aadhaarHash || generateHash(user.email);
    await logCustodyAction('user_kyc', `kyc_${status}`, userHash);

    // Notify user
    const message = status === 'verified' ? 'Your KYC has been approved.' : `Your KYC has been rejected: ${reason}`;
    await sendKycStatusEmail(user.email, status, message);

    logger.info('Admin updated KYC status', { userId, status, adminId: req.user.userId });

    res.json({ message: `KYC ${status} successfully` });
  } catch (error) {
    logger.error('Update KYC status failed', { error: error.message });
    res.status(500).json({ message: 'Server error' });
  }
};

