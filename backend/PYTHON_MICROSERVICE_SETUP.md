# Document Verification Python Microservice Setup Guide

## Overview
This Python microservice handles all AI/ML-based document verification tasks including:
- AI-generated text detection
- Face deepfake detection
- Document tampering detection
- Signature verification
- OCR and content validation
- PDF metadata analysis

## Installation

### Prerequisites
- Python 3.9+
- CUDA (for GPU acceleration, optional but recommended)
- FFmpeg (for video processing)

### Step 1: Create Virtual Environment
```bash
# Create virtual environment
python -m venv venv

# Activate virtual environment
# On Windows
venv\Scripts\activate
# On Linux/Mac
source venv/bin/activate
```

### Step 2: Install Dependencies

```bash
# Core dependencies
pip install fastapi==0.104.1
pip install uvicorn==0.24.0
pip install python-multipart==0.0.6
pip install python-dotenv==1.0.0
pip install requests==2.31.0

# AI/ML Models for Text Detection
pip install transformers==4.35.2
pip install torch==2.1.1
pip install numpy==1.24.3

# Image & Deepfake Detection
pip install opencv-python==4.8.1.78
pip install opencv-python-headless==4.8.1.78
pip install pillow==10.1.0
pip install scikit-image==0.22.0
pip install imagededup==0.3.0

# Face Detection & Deepfake
pip install facenet-pytorch==2.5.2
pip install insightface==0.7.3
pip install retinaface==0.0.13
pip install albumentations==1.3.1

# OCR
pip install pytesseract==0.3.10
pip install pdf2image==1.16.3
pip install paddleocr==2.7.0.3
pip install pdfplumber==0.10.4

# PDF Processing
pip install PyPDF2==3.0.1
pip install pdf-lib==0.2.0
pip install pypdf==3.17.1

# Signature Verification
pip install scikit-learn==1.3.2
pip install keras==2.14.0
pip install tensorflow==2.14.0

# Utility libraries
pip install pydantic==2.5.0
pip install pyyaml==6.0.1
pip install Pillow==10.1.0

# Logging and monitoring
pip install python-json-logger==2.0.7
pip install prometheus-client==0.19.0
```

### Step 3: Download Pre-trained Models

```bash
# Create models directory
mkdir -p models

# Download models (can be done on first run)
python download_models.py
```

### Step 4: Environment Configuration

Create `.env` file:
```
FLASK_ENV=production
HOST=0.0.0.0
PORT=5000
WORKERS=4
DEBUG=False

# Model Configuration
MODEL_CACHE_DIR=./models
USE_GPU=True
GPU_MEMORY_FRACTION=0.7

# Processing Configuration
MAX_FILE_SIZE_MB=50
TIMEOUT_SECONDS=120
TEMP_DIR=./temp

# Logging
LOG_LEVEL=INFO
LOG_FILE=verification_service.log
```

## Project Structure

```
python-verification-service/
├── app.py                          # Main FastAPI application
├── config.py                       # Configuration settings
├── models/                         # Pre-trained ML models
│   ├── ai_text_detector.py         # AI text detection models
│   ├── deepfake_detector.py        # Deepfake detection models
│   ├── tampering_detector.py       # Document tampering detection
│   ├── signature_verifier.py       # Signature verification
│   └── ocr_analyzer.py             # OCR and content analysis
├── services/                       # Core verification services
│   ├── document_service.py         # Document processing
│   ├── analysis_service.py         # Multi-stage analysis
│   └── reporting_service.py        # Result compilation
├── routers/                        # API routes
│   └── verification.py             # Verification endpoints
├── utils/                          # Utility functions
│   ├── validators.py               # Input validation
│   ├── preprocessing.py            # Document preprocessing
│   └── logger.py                   # Logging setup
├── requirements.txt                # Python dependencies
└── download_models.py              # Model download script
```

## Running the Service

### Development Mode
```bash
uvicorn app:app --host 0.0.0.0 --port 5000 --reload
```

### Production Mode (using Gunicorn)
```bash
pip install gunicorn==21.2.0

gunicorn -w 4 -k uvicorn.workers.UvicornWorker -b 0.0.0.0:5000 app:app
```

## API Endpoints

### 1. Document Verification (Main Endpoint)
```
POST /api/verify-document
```

**Request:**
```json
{
  "document_url": "https://cloudinary.url/document.pdf",
  "document_type": "court_order",
  "verification_id": "mongo_verification_id",
  "config": {
    "enable_ai_text_detection": true,
    "enable_deepfake_detection": true,
    "enable_tampering_detection": true,
    "enable_signature_verification": true,
    "enable_ocr_analysis": true,
    "enable_metadata_analysis": true
  }
}
```

**Response:**
```json
{
  "verification_id": "mongo_id",
  "status": "completed",
  "ai_text_detection": {
    "ai_text_probability": 0.82,
    "human_text_probability": 0.18,
    "confidence": 0.95,
    "detected_patterns": ["repetitive_phrases"],
    "model_used": "roberta-detector",
    "processing_time_ms": 1200
  },
  "deepfake_detection": {
    "is_deepfake_probability": 0.21,
    "authenticity_score": 0.79,
    "face_detected": true,
    "morphing_detected": false,
    "model_used": "FaceForensics+"
  },
  "tampering_detection": {
    "tamper_probability": 0.15,
    "suspicious_edits": []
  },
  "signature_verification": { ... },
  "ocr_analysis": { ... },
  "metadata_analysis": { ... }
}
```

### 2. Health Check
```
GET /api/health
```

### 3. Model Status
```
GET /api/models/status
```

## Integration with MERN Backend

Update Node.js `.env`:
```
PYTHON_VERIFICATION_SERVICE=http://localhost:5000
DOCUMENT_VERIFICATION_ENABLED=true
```

Update Node.js `server.js`:
```javascript
// Add verification routes
const verificationRoutes = require('./routes/verificationRoutes');
app.use('/api/verification', verificationRoutes);
```

## Performance Optimization

### GPU Support
```python
import torch
torch.cuda.is_available()  # Check GPU availability
```

### Caching
Models are cached in memory after first load. Configure:
```python
# config.py
MODEL_CACHE_ENABLED = True
MAX_CACHE_SIZE_GB = 8
```

### Async Processing
For large-scale deployments, use task queue:
```bash
pip install celery==5.3.4
pip install redis==5.0.1
```

## Troubleshooting

### CUDA Out of Memory
Reduce batch size or enable gradient checkpointing:
```python
os.environ['CUDA_VISIBLE_DEVICES'] = '0'  # Use specific GPU
```

### Model Download Issues
```bash
# Manual model download
python -c "from transformers import AutoModel; AutoModel.from_pretrained('roberta-base')"
```

### OCR Issues
Ensure Tesseract is installed:
```bash
# Windows
choco install tesseract

# Linux
sudo apt-get install tesseract-ocr

# Mac
brew install tesseract
```

## Security Considerations

1. **File Validation**
   - Validate file type and size
   - Scan for malware before processing
   - Use sandboxed execution environment

2. **Data Privacy**
   - Implement data encryption
   - Set automatic cleanup for temp files
   - Follow GDPR/DPDP Act compliance

3. **Rate Limiting**
```bash
pip install slowapi==0.1.9
```

## Monitoring

Access metrics at:
```
http://localhost:5000/metrics
```

## Next Steps

1. Install and test Python microservice
2. Create async job queue (BullMQ) for Node.js
3. Build admin dashboard for verification results
4. Implement document upload UI in React frontend
5. Add manual review workflow for high-risk documents

## Support & Debugging

Enable debug logging:
```python
import logging
logging.basicConfig(level=logging.DEBUG)
```

View logs:
```bash
tail -f verification_service.log
```

---

**Last Updated:** February 2026
**Maintained by:** LEGALVAULT Dev Team
