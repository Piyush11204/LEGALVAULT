# Document Verification System - Complete Implementation Guide

## Table of Contents
1. [System Architecture](#system-architecture)
2. [Phase 1: Backend Setup](#phase-1-backend-setup)
3. [Phase 2: Python Microservice](#phase-2-python-microservice)
4. [Phase 3: Async Job Queue](#phase-3-async-job-queue)
5. [Phase 4: Frontend UI](#phase-4-frontend-ui)
6. [Phase 5: Admin Dashboard](#phase-5-admin-dashboard)
7. [Deployment](#deployment)
8. [API Reference](#api-reference)

---

## System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         React Frontend                           │
│  (Upload UI, Verification Results, Admin Dashboard)             │
└────────────────────┬────────────────────────────────────────────┘
                     │
                     │ HTTP/REST
                     ▼
┌─────────────────────────────────────────────────────────────────┐
│                    Node.js/Express Backend                       │
│  - Document Upload (Cloudinary)                                 │
│  - Verification API Endpoints                                   │
│  - Job Queue Management (BullMQ)                                │
│  - Database (MongoDB)                                           │
└────────────────────┬────────────────────────────────────────────┘
                     │
          ┌──────────┼──────────┐
          │          │          │
     MongoDB      Redis    Python Service
     (Data)    (Queue)    (Analysis)
          │          │          │
          │          ▼          │
          │      ┌────────┐     │
          │      │ BullMQ │     │
          │      └────┬───┘     │
          │           │         │
          └───────────┼─────────┘
                      │
                      ▼
          ┌─────────────────────────┐
          │  Python FastAPI Service │
          │  - OCR (PaddleOCR)      │
          │  - AI Text Detection    │
          │  - Deepfake Detection   │
          │  - Tampering Detection  │
          │  - Signature Verify     │
          │  - Metadata Analysis    │
          └─────────────────────────┘
```

---

## Phase 1: Backend Setup (COMPLETED)

### ✅ Files Created:
1. **`models/DocumentVerification.js`** - Mongoose schema with comprehensive verification fields
2. **`controllers/DocumentVerificationController.js`** - API endpoint handlers
3. **`services/DocumentVerificationService.js`** - Business logic and risk scoring
4. **`routes/verificationRoutes.js`** - API routes

### ✅ Database Schema Includes:
- Document metadata (type, size, URL)
- AI text detection results
- Deepfake detection results
- Tampering detection results
- Signature verification results
- OCR analysis results
- Metadata analysis results
- Composite risk assessment with scoring algorithm
- Manual review tracking
- Audit trail

---

## Phase 2: Python Microservice Setup

### Step 1: Create Python Project Structure
```bash
# Create Python project directory
mkdir python-verification-service
cd python-verification-service

# Create virtual environment
python -m venv venv

# Activate environment
# Windows
venv\Scripts\activate
# Linux/Mac
source venv/bin/activate
```

### Step 2: Install Dependencies

Create `requirements.txt`:
```
# Core
fastapi==0.104.1
uvicorn==0.24.0
python-multipart==0.0.6
python-dotenv==1.0.0
requests==2.31.0

# AI/ML
transformers==4.35.2
torch==2.1.1
numpy==1.24.3
scikit-learn==1.3.2
Keras==2.14.0
tensorflow==2.14.0

# Image Processing & Deepfakes
opencv-python==4.8.1.78
Pillow==10.1.0
scikit-image==0.22.0
imagededup==0.3.0
facenet-pytorch==2.5.2

# OCR
pytesseract==0.3.10
pdf2image==1.16.3
paddleocr==2.7.0.3
pdfplumber==0.10.4

# PDF
PyPDF2==3.0.1
pypdf==3.17.1

# Utils
pydantic==2.5.0
pyyaml==6.0.1
python-json-logger==2.0.7
```

```bash
pip install -r requirements.txt
```

### Step 3: Create Python Application Structure

```
python-verification-service/
├── app.py                    # Main FastAPI app (see PYTHON_FASTAPI_TEMPLATE.md)
├── config.py                 # Configuration
├── requirements.txt
├── .env
├── models/
│   ├── ai_detector.py        # GPT/AI text detection
│   ├── deepfake_detector.py  # Face deepfake detection
│   ├── tampering_detector.py # Document tampering
│   ├── signature_verifier.py # Signature verification
│   └── ocr_analyzer.py       # OCR & content validation
├── services/
│   ├── document_service.py   # Document download & processing
│   └── verification_service.py # Orchestration
├── utils/
│   ├── preprocessing.py      # Image/PDF preprocessing
│   ├── validators.py         # Input validation
│   └── logger.py             # Logging
└── models_cache/             # Downloaded ML models
```

### Step 4: Create app.py

See `PYTHON_FASTAPI_TEMPLATE.md` for full implementation.

Key endpoints:
```
POST /api/verify-document          # Main verification endpoint
GET  /api/health                   # Health check
GET  /api/models/status            # Model status
```

### Step 5: Run Python Service

```bash
# Development
uvicorn app:app --host 0.0.0.0 --port 5000 --reload

# Production (with Gunicorn)
pip install gunicorn==21.2.0
gunicorn -w 4 -k uvicorn.workers.UvicornWorker -b 0.0.0.0:5000 app:app
```

---

## Phase 3: Async Job Queue Setup

### Step 1: Install BullMQ and Redis

```bash
npm install bullmq
npm install redis
npm install @types/bull  # For TypeScript support
```

### Step 2: Create Queue Configuration

Create `backend/config/queue.js`:

```javascript
const Queue = require('bullmq').Queue;
const { createClient } = require('redis');

// Redis connection
const connection = {
  host: process.env.REDIS_HOST || 'localhost',
  port: process.env.REDIS_PORT || 6379,
  password: process.env.REDIS_PASSWORD,
};

// Create document verification queue
const documentVerificationQueue = new Queue('document-verification', {
  connection,
  defaultJobOptions: {
    attempts: 3,
    backoff: {
      type: 'exponential',
      delay: 2000,
    },
    removeOnComplete: true,
  },
});

module.exports = {
  documentVerificationQueue,
  connection,
};
```

### Step 3: Create Queue Worker

Create `backend/jobs/documentVerificationWorker.js`:

```javascript
const { Worker } = require('bullmq');
const axios = require('axios');
const DocumentVerificationService = require('../services/DocumentVerificationService');
const { connection } = require('../config/queue');

const verificationWorker = new Worker(
  'document-verification',
  async (job) => {
    const { verificationId, documentUrl } = job.data;

    try {
      // Send to Python microservice
      const analysisResults = await axios.post(
        `${process.env.PYTHON_VERIFICATION_SERVICE}/api/verify-document`,
        {
          document_url: documentUrl,
          verification_id: verificationId,
          config: {
            enable_ai_text_detection: true,
            enable_deepfake_detection: true,
            enable_tampering_detection: true,
            enable_signature_verification: true,
            enable_ocr_analysis: true,
            enable_metadata_analysis: true,
          },
        },
        { timeout: 120000 }
      );

      // Process results
      await DocumentVerificationService.processVerificationResults(
        verificationId,
        analysisResults.data
      );

      return { success: true, verificationId };
    } catch (error) {
      throw new Error(`Verification failed: ${error.message}`);
    }
  },
  { connection }
);

verificationWorker.on('completed', (job) => {
  console.log(`Job ${job.id} completed`);
});

verificationWorker.on('failed', (job, err) => {
  console.log(`Job ${job.id} failed with error:`, err.message);
});

module.exports = verificationWorker;
```

### Step 4: Update Controller to Use Queue

Modify `DocumentVerificationController.js`:

```javascript
const { documentVerificationQueue } = require('../config/queue');

exports.uploadAndVerifyDocument = async (req, res) => {
  try {
    // ... upload logic ...

    const verification = await DocumentVerificationService.initiateVerification(
      documentData,
      userId
    );

    // Add job to queue instead of immediate async
    await documentVerificationQueue.add(
      'verify',
      {
        verificationId: verification._id.toString(),
        documentUrl: uploadResult.secure_url,
      },
      {
        jobId: verification._id.toString(),
        priority: 1,
      }
    );

    res.status(201).json({
      success: true,
      message: 'Document queued for verification',
      data: {
        verificationId: verification._id,
        status: 'pending',
      },
    });
  } catch (error) {
    // ... error handling ...
  }
};
```

---

## Phase 4: Frontend UI Components

### Create Evidence Upload Component

Create `frontend/src/pages/Admin/EvidenceVerification.jsx`:

```jsx
import React, { useState, useEffect } from 'react';
import {
  Upload,
  CheckCircle,
  AlertCircle,
  XCircle,
  Clock,
  Eye,
} from 'lucide-react';

const EvidenceVerification = () => {
  const [uploadedFiles, setUploadedFiles] = useState([]);
  const [verifications, setVerifications] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedVerification, setSelectedVerification] = useState(null);
  const [showDetails, setShowDetails] = useState(false);

  const handleFileUpload = async (e) => {
    const files = Array.from(e.target.files);
    const formData = new FormData();

    files.forEach((file) => {
      formData.append('document', file);
      formData.append('documentType', 'evidence');
      formData.append('caseId', 'current-case-id'); // Get from context
    });

    setLoading(true);
    try {
      const response = await fetch('/api/verification/upload', {
        method: 'POST',
        body: formData,
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
      });

      const data = await response.json();
      if (data.success) {
        setVerifications([...verifications, data.data]);
      }
    } catch (error) {
      console.error('Upload failed:', error);
    } finally {
      setLoading(false);
    }
  };

  const getRiskBadge = (riskLevel) => {
    switch (riskLevel) {
      case 'CRITICAL':
        return <span className="px-3 py-1 bg-red-500 text-white rounded-full text-xs font-bold">🔴 CRITICAL</span>;
      case 'HIGH':
        return <span className="px-3 py-1 bg-orange-500 text-white rounded-full text-xs font-bold">🟠 HIGH</span>;
      case 'MEDIUM':
        return <span className="px-3 py-1 bg-yellow-500 text-white rounded-full text-xs font-bold">🟡 MEDIUM</span>;
      case 'LOW':
        return <span className="px-3 py-1 bg-green-500 text-white rounded-full text-xs font-bold">🟢 LOW</span>;
      default:
        return null;
    }
  };

  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold mb-6">Evidence Verification</h1>

      {/* Upload Section */}
      <div className="bg-white rounded-lg shadow p-6 mb-6">
        <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
          <Upload className="w-12 h-12 mx-auto text-gray-400 mb-4" />
          <p className="text-gray-600 mb-4">Upload legal documents for AI-powered verification</p>
          <input
            type="file"
            multiple
            onChange={handleFileUpload}
            accept=".pdf,.jpg,.jpeg,.png"
            className="hidden"
            id="file-upload"
          />
          <label
            htmlFor="file-upload"
            className="bg-blue-600 text-white px-6 py-2 rounded-lg cursor-pointer hover:bg-blue-700"
          >
            Select Files
          </label>
        </div>
      </div>

      {/* Verification Results */}
      <div className="bg-white rounded-lg shadow">
        <div className="p-6 border-b">
          <h2 className="text-xl font-bold">Verification Results</h2>
        </div>
        <div className="divide-y">
          {verifications.map((verification) => (
            <div
              key={verification._id}
              className="p-4 flex items-center justify-between hover:bg-gray-50"
            >
              <div className="flex-1">
                <p className="font-medium">{verification.fileName}</p>
                <p className="text-sm text-gray-600">
                  Risk Score: {verification.riskAssessment?.overall_risk_score}%
                </p>
              </div>

              <div className="flex items-center gap-4">
                {getRiskBadge(verification.riskAssessment?.risk_level)}

                {verification.verificationStatus === 'pending' && (
                  <Clock className="w-5 h-5 text-yellow-600 animate-spin" />
                )}
                {verification.verificationStatus === 'completed' &&
                  verification.riskAssessment?.risk_level === 'LOW' && (
                    <CheckCircle className="w-5 h-5 text-green-600" />
                  )}
                {verification.verificationStatus === 'completed' &&
                  (verification.riskAssessment?.risk_level === 'HIGH' ||
                    verification.riskAssessment?.risk_level === 'CRITICAL') && (
                    <AlertCircle className="w-5 h-5 text-red-600" />
                  )}

                <button
                  onClick={() => {
                    setSelectedVerification(verification);
                    setShowDetails(true);
                  }}
                  className="text-blue-600 hover:text-blue-800"
                >
                  <Eye className="w-5 h-5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Detail Modal */}
      {showDetails && selectedVerification && (
        <VerificationDetailsModal
          verification={selectedVerification}
          onClose={() => setShowDetails(false)}
        />
      )}
    </div>
  );
};

export default EvidenceVerification;
```

---

## Phase 5: Admin Dashboard Components

Create `frontend/src/pages/Admin/VerificationDashboard.jsx`:

```jsx
const VerificationDashboard = () => {
  const [stats, setStats] = useState(null);
  const [highRiskDocs, setHighRiskDocs] = useState([]);

  useEffect(() => {
    fetchStats();
    fetchHighRiskDocuments();
  }, []);

  const fetchStats = async () => {
    const response = await fetch('/api/verification/analytics/stats', {
      headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
    });
    const data = await response.json();
    setStats(data.data);
  };

  const fetchHighRiskDocuments = async () => {
    const response = await fetch('/api/verification/analytics/high-risk', {
      headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
    });
    const data = await response.json();
    setHighRiskDocs(data.data);
  };

  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold mb-6">Document Verification Dashboard</h1>

      {/* Stats Grid */}
      {stats && (
        <div className="grid grid-cols-4 gap-4 mb-6">
          <StatCard title="Total Verifications" value={stats.total_verifications} />
          <StatCard title="Pending" value={stats.pending} color="yellow" />
          <StatCard title="Completed" value={stats.completed} color="green" />
          <StatCard title="Flagged for Review" value={stats.flagged_for_review} color="red" />
        </div>
      )}

      {/* Risk Breakdown */}
      {stats && (
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <h2 className="text-xl font-bold mb-4">Risk Distribution</h2>
          <div className="grid grid-cols-4 gap-4">
            <div className="text-center">
              <p className="text-3xl font-bold text-green-600">{stats.risk_breakdown.low}</p>
              <p className="text-gray-600">Low Risk</p>
            </div>
            <div className="text-center">
              <p className="text-3xl font-bold text-yellow-600">{stats.risk_breakdown.medium}</p>
              <p className="text-gray-600">Medium Risk</p>
            </div>
            <div className="text-center">
              <p className="text-3xl font-bold text-orange-600">{stats.risk_breakdown.high}</p>
              <p className="text-gray-600">High Risk</p>
            </div>
            <div className="text-center">
              <p className="text-3xl font-bold text-red-600">{stats.risk_breakdown.critical}</p>
              <p className="text-gray-600">Critical</p>
            </div>
          </div>
        </div>
      )}

      {/* High Risk Documents Table */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="p-6 border-b font-bold">High Risk Documents Requiring Review</div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="px-6 py-3 text-left text-sm font-medium">File Name</th>
                <th className="px-6 py-3 text-left text-sm font-medium">Risk Score</th>
                <th className="px-6 py-3 text-left text-sm font-medium">Issues Detected</th>
                <th className="px-6 py-3 text-left text-sm font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {highRiskDocs.map((doc) => (
                <tr key={doc._id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 text-sm">{doc.fileName}</td>
                  <td className="px-6 py-4 text-sm font-bold">{doc.riskAssessment?.overall_risk_score}%</td>
                  <td className="px-6 py-4 text-sm">
                    {doc.riskAssessment?.risk_factors?.slice(0, 2).map((f, i) => (
                      <span key={i} className="inline-block bg-red-100 text-red-800 px-2 py-1 rounded text-xs mr-2">
                        {f.factor}
                      </span>
                    ))}
                  </td>
                  <td className="px-6 py-4 text-sm">
                    <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                      doc.riskAssessment?.risk_level === 'CRITICAL'
                        ? 'bg-red-500 text-white'
                        : 'bg-orange-500 text-white'
                    }`}>
                      {doc.riskAssessment?.risk_level}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default VerificationDashboard;
```

---

## Deployment

### Production Checklist

- [ ] Set up Redis cluster
- [ ] Configure Python microservice with GPU
- [ ] Set up reverse proxy (nginx)
- [ ] Configure SSL certificates
- [ ] Set up monitoring and logging
- [ ] Configure rate limiting
- [ ] Set up backup procedures
- [ ] Test failover scenarios

### Environment Variables

```env
# Node Backend
PYTHON_VERIFICATION_SERVICE=http://python-service:5000
REDIS_HOST=redis
REDIS_PORT=6379
DOCUMENT_VERIFICATION_ENABLED=true
MAX_FILE_SIZE_MB=50

# Python Service
FLASK_ENV=production
USE_GPU=true
MODEL_CACHE_DIR=/models
LOG_LEVEL=INFO
```

---

## API Reference

### Upload and Verify Document
```
POST /api/verification/upload
Content-Type: multipart/form-data

Parameters:
- document: File
- documentType: "id_proof" | "legal_document" | "court_order" | "fir" | "contract" | etc.
- caseId: string (optional)

Response:
{
  "success": true,
  "message": "Document uploaded and verification initiated",
  "data": {
    "verificationId": "mongo_id",
    "status": "pending"
  }
}
```

### Get Verification Status
```
GET /api/verification/:verificationId

Response:
{
  "success": true,
  "data": {
    "_id": "mongo_id",
    "verificationStatus": "completed",
    "riskAssessment": {
      "overall_risk_score": 45,
      "risk_level": "MEDIUM",
      "risk_factors": [...],
      "recommendations": [...]
    },
    "aiTextDetection": {...},
    "deepfakeDetection": {...},
    ...
  }
}
```

### Get High Risk Documents
```
GET /api/verification/analytics/high-risk?limit=15

Response:
{
  "success": true,
  "data": [...]
}
```

### Submit Manual Review
```
POST /api/verification/:verificationId/manual-review

Body:
{
  "status": "approved" | "rejected",
  "notes": "Review notes..."
}

Response:
{
  "success": true,
  "message": "Manual review submitted successfully",
  "data": {...}
}
```

---

## Support

For issues or questions, contact the LEGALVAULT dev team at: dev@legalvault.io

**Last Updated:** February 2026
