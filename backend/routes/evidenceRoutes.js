const express = require('express');
const router = express.Router();
const { 
  uploadEvidence, 
  getEvidence, 
  updateEvidence, 
  deleteEvidence, 
  getAllEvidence 
} = require('../controllers/evidenceController');
const authMiddleware = require('../middlewares/authMiddleware');
const roleMiddleware = require('../middlewares/roleMiddleware');
const fileMiddleware = require('../middlewares/fileMiddleware');
const rateLimitMiddleware = require('../middlewares/rateLimitMiddleware');

// Evidence routes
router.post('/upload', 
  authMiddleware, 
  roleMiddleware(['officer', 'admin']), 
  fileMiddleware, 
  rateLimitMiddleware,
  uploadEvidence
);

router.get('/:id', 
  authMiddleware, 
  roleMiddleware(['officer', 'forensic', 'legal', 'admin']), 
  getEvidence
);

router.put('/:id', 
  authMiddleware, 
  roleMiddleware(['officer', 'admin']), 
  updateEvidence
);

router.delete('/:id', 
  authMiddleware, 
  roleMiddleware(['officer', 'admin']), 
  deleteEvidence
);

// Admin routes
router.get('/', 
  authMiddleware, 
  roleMiddleware(['admin']), 
  getAllEvidence
);

module.exports = router;