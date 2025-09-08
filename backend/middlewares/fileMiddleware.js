const multer = require('multer');
const logger = require('../utils/logger');

// Configure Multer for file uploads
const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
  const allowedTypes = [
    'image/jpeg',
    'image/png',
    'video/mp4',
    'application/pdf',
    'audio/mpeg',
    'audio/wav'
  ];

  if (!allowedTypes.includes(file.mimetype)) {
    logger.warn('Invalid file type uploaded', { mimetype: file.mimetype, path: req.path });
    return cb(new Error('Invalid file type. Allowed: JPEG, PNG, MP4, PDF, MP3, WAV'), false);
  }

  if (file.size > 100 * 1024 * 1024) {
    logger.warn('File size limit exceeded', { size: file.size, path: req.path });
    return cb(new Error('File size exceeds 100MB limit'), false);
  }

  cb(null, true);
};

const upload = multer({
  storage,
  limits: { fileSize: 100 * 1024 * 1024 },
  fileFilter
}).single('evidence');

const multerMiddleware = (req, res, next) => {
  upload(req, res, (err) => {
    if (err instanceof multer.MulterError) {
      logger.error('Multer error during file upload', { error: err.message, path: req.path });
      return res.status(400).json({ message: 'File upload error: ' + err.message });
    } else if (err) {
      logger.error('File validation error', { error: err.message, path: req.path });
      return res.status(400).json({ message: err.message });
    }

    if (!req.file) {
      logger.warn('No file uploaded', { path: req.path });
      return res.status(400).json({ message: 'No file uploaded' });
    }

    logger.info('File uploaded successfully', {
      filename: req.file.originalname,
      size: req.file.size,
      mimetype: req.file.mimetype,
      path: req.path
    });
    next();
  });
};

module.exports = multerMiddleware;