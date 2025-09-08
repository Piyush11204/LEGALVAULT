const mongoose = require('mongoose');

const evidenceMetadataSchema = new mongoose.Schema({
  evidenceId: {
    type: String, // Blockchain-generated ID
    required: true,
    unique: true,
  },
  hash: {
    type: String, // SHA-256 hash of file
    required: true,
  },
  cloudinaryPublicId: {
    type: String, // Cloudinary public_id
    required: true,
  },
  cloudinaryUrl: {
    type: String, // Cloudinary secure_url
    required: true,
  },
  enhancedPublicId: {
    type: String, // Cloudinary public_id for enhanced version
  },
  enhancedUrl: {
    type: String, // Cloudinary secure_url for enhanced version
  },
  uploaderId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  fileType: {
    type: String, // e.g., image/jpeg, video/mp4
    required: true,
  },
  fileName: {
    type: String,
    required: true,
  },
  size: {
    type: Number, // File size in bytes
    required: true,
  },
  status: {
    type: String,
    enum: ['pending', 'approved', 'archived'],
    default: 'pending',
  },
  caseId: {
    type: String, // Optional case identifier
  },
  uploadDate: {
    type: Date,
    default: Date.now,
  },
  metadata: {
    type: Object, // e.g., GPS, EXIF, uploader details
  },
});

evidenceMetadataSchema.index({ evidenceId: 1 });
evidenceMetadataSchema.index({ uploaderId: 1 });
evidenceMetadataSchema.index({ status: 1 });

module.exports = mongoose.model('EvidenceMetadata', evidenceMetadataSchema);

