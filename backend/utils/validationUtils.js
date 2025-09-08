const Joi = require('joi');

// Schema for user registration
const registerSchema = Joi.object({
  email: Joi.string().email().required().messages({
    'string.email': 'Please provide a valid email',
    'any.required': 'Email is required',
  }),
  password: Joi.string().min(8).required().messages({
    'string.min': 'Password must be at least 8 characters long',
    'any.required': 'Password is required',
  }),
  phone: Joi.string().pattern(/^\d{10}$/).required().messages({
    'string.pattern.base': 'Phone number must be a valid 10-digit number',
    'any.required': 'Phone number is required',
  }),
  role: Joi.string().valid('officer', 'forensic', 'legal', 'admin').required().messages({
    'any.only': 'Invalid role',
    'any.required': 'Role is required',
  }),
  agency: Joi.string().optional(),
});

// Schema for login
const loginSchema = Joi.object({
  email: Joi.string().email().required().messages({
    'string.email': 'Please provide a valid email',
    'any.required': 'Email is required',
  }),
  password: Joi.string().required().messages({
    'any.required': 'Password is required',
  }),
});

// Schema for forgot password
const forgotPasswordSchema = Joi.object({
  email: Joi.string().email().required().messages({
    'string.email': 'Please provide a valid email',
    'any.required': 'Email is required',
  }),
});

// Schema for reset password
const resetPasswordSchema = Joi.object({
  token: Joi.string().required().messages({
    'any.required': 'Reset token is required',
  }),
  newPassword: Joi.string().min(8).required().messages({
    'string.min': 'New password must be at least 8 characters long',
    'any.required': 'New password is required',
  }),
});

// Schema for Aadhaar KYC
const kycSchema = Joi.object({
  aadhaarNumber: Joi.string().pattern(/^\d{12}$/).required().messages({
    'string.pattern.base': 'Aadhaar number must be a valid 12-digit number',
    'any.required': 'Aadhaar number is required',
  }),
  phone: Joi.string().pattern(/^\d{10}$/).required().messages({
    'string.pattern.base': 'Phone number must be a valid 10-digit number',
    'any.required': 'Phone number is required',
  }),
});

// Schema for file upload
const fileUploadSchema = Joi.object({
  fileType: Joi.string()
    .valid('image/jpeg', 'image/png', 'video/mp4', 'application/pdf', 'audio/mpeg', 'audio/wav')
    .required()
    .messages({
      'any.only': 'Invalid file type',
      'any.required': 'File type is required',
    }),
  fileSize: Joi.number().max(100 * 1024 * 1024).required().messages({
    'number.max': 'File size must not exceed 100MB',
    'any.required': 'File size is required',
  }),
  caseId: Joi.string().optional(),
});

// Validate input and throw error if invalid
function validateInput(data, schema) {
  const { error, value } = schema.validate(data, { abortEarly: false });
  if (error) {
    throw new Error(error.details.map((err) => err.message).join(', '));
  }
  return value;
}

module.exports = {
  registerSchema,
  loginSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  kycSchema,
  fileUploadSchema,
  validateInput,
};

