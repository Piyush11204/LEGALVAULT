const Joi = require("joi");

// Schema for user registration
const registerSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().min(8).required(),
  phone: Joi.string()
    .pattern(/^\d{10}$/)
    .required(),
  fullName: Joi.string().min(2).max(100).optional(),
  role: Joi.string()
    .valid("user", "admin", "police", "lawyer", "judge", "forensic_expert")
    .default("user"),
  agency: Joi.string().max(200).optional().allow("", null),
});

// Schema for login
const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required(),
});

// Schema for forgot password
const forgotPasswordSchema = Joi.object({
  email: Joi.string().email().required(),
});

// Schema for reset password
const resetPasswordSchema = Joi.object({
  token: Joi.string().required(),
  password: Joi.string().min(8).required(),
});

// Schema for file upload validation
const fileUploadSchema = Joi.object({
  fileType: Joi.string().required(),
  fileSize: Joi.number()
    .max(100 * 1024 * 1024)
    .required(), // Max 100MB
  caseId: Joi.string().optional().allow("", null),
  description: Joi.string().optional().allow("", null),
});

module.exports = {
  registerSchema,
  loginSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  fileUploadSchema,
};
