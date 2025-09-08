const axios = require('axios');
const crypto = require('crypto');

const SANDBOX_BASE_URL = 'https://api.sandbox.co.in';
const API_KEY = process.env.SANDBOX_API_KEY;

// Generate OTP for Aadhaar KYC
async function generateKycOtp(aadhaarNumber, phone) {
  try {
    const response = await axios.post(
      `${SANDBOX_BASE_URL}/aadhaar-okyc-generate-otp`,
      { aadhaarNumber, phone },
      { headers: { Authorization: `Bearer ${API_KEY}` } }
    );
    return response.data; // { success, transactionId }
  } catch (error) {
    throw new Error(`KYC OTP generation failed: ${error.response?.data?.message || error.message}`);
  }
}

// Verify OTP and retrieve KYC details
async function verifyKycOtp(transactionId, otp, aadhaarNumber) {
  try {
    const response = await axios.post(
      `${SANDBOX_BASE_URL}/aadhaar-okyc-verify-otp`,
      { transactionId, otp },
      { headers: { Authorization: `Bearer ${API_KEY}` } }
    );
    if (response.data.success) {
      const { name, dob, gender, address } = response.data.details;
      const aadhaarHash = crypto.createHash('sha256').update(aadhaarNumber).digest('hex');
      return {
        aadhaarHash,
        verifiedDetails: { name, dob, gender, address },
      };
    }
    throw new Error('KYC verification failed');
  } catch (error) {
    throw new Error(`KYC OTP verification failed: ${error.response?.data?.message || error.message}`);
  }
}

module.exports = {
  generateKycOtp,
  verifyKycOtp,
};

