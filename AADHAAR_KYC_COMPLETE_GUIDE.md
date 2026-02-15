# Aadhaar KYC Integration - Complete Setup Guide

## Project Overview
This document provides complete instructions for integrating Aadhaar-based KYC authentication into the LegalVault application using Sandbox Financial Technologies API.

## Architecture Overview

```
┌─────────────────────────────────────────────────────────────────────┐
│                        User Browser (Frontend)                       │
│  ┌────────────────────────────────────────────────────────────────┐  │
│  │ Login Component with KYC Modal                                 │  │
│  │ - Email/Password Input                                         │  │
│  │ - Aadhaar Number Input                                         │  │
│  │ - OTP Verification                                             │  │
│  └────────────────────────────────────────────────────────────────┘  │
└─────────────────────┬──────────────────────────────────────────────┘
                      │ HTTPS
                      ↓
┌─────────────────────────────────────────────────────────────────────┐
│              Backend Server (Node.js + Express)                      │
│  ┌────────────────────────────────────────────────────────────────┐  │
│  │ Authentication Controller                                      │  │
│  │ - Login endpoint                                               │  │
│  └────────────────────────────────────────────────────────────────┘  │
│  ┌────────────────────────────────────────────────────────────────┐  │
│  │ KYC Controller                                                 │  │
│  │ - Generate OTP                                                 │  │
│  │ - Verify OTP                                                   │  │
│  │ - Get KYC Status                                               │  │
│  │ - Admin Management                                             │  │
│  └────────────────────────────────────────────────────────────────┘  │
│  ┌────────────────────────────────────────────────────────────────┐  │
│  │ KYC Service                                                    │  │
│  │ - Call Sandbox API                                             │  │
│  │ - JWT Token Generation                                         │  │
│  │ - Error Handling                                               │  │
│  └────────────────────────────────────────────────────────────────┘  │
│  ┌────────────────────────────────────────────────────────────────┐  │
│  │ MongoDB Database                                               │  │
│  │ - User KYC Data                                                │  │
│  │ - Transaction History                                          │  │
│  │ - Audit Logs                                                   │  │
│  └────────────────────────────────────────────────────────────────┘  │
└─────────────────────┬──────────────────────────────────────────────┘
                      │ HTTPS
                      ↓
┌─────────────────────────────────────────────────────────────────────┐
│           Sandbox Financial Technologies - KYC API                   │
│  Base URL: https://api.sandbox.co.in                                 │
│  - POST /kyc/aadhaar/okyc/otp           (Generate OTP)              │
│  - POST /kyc/aadhaar/okyc/otp/verify    (Verify OTP)               │
│  - POST /kyc/aadhaar/okyc/data/retrieve (Get KYC Data)             │
└─────────────────────────────────────────────────────────────────────┘
```

## Prerequisites

### Backend Requirements
- Node.js 16+
- MongoDB 4.4+
- npm or yarn

### Frontend Requirements
- Node.js 16+
- React 18+
- Tailwind CSS
- npm or yarn

### External Services
- Sandbox API Account (https://developer.sandbox.co.in/)
- API Key and API Secret from Sandbox

## Setup Instructions

### Phase 1: Backend Setup

#### 1.1 Install Dependencies
```bash
cd backend
npm install
```

#### 1.2 Configure Environment Variables

Edit `.env` file (already created):
```dotenv
# MongoDB Connection
MONGO_URI=mongodb+srv://user:pass@cluster.mongodb.net/db

# JWT Configuration
JWT_SECRET=your_jwt_secret_here

# Sandbox API Credentials
SANDBOX_API_KEY=key_live_xxxxxxxxxxxxx
SANDBOX_API_SECRET=secret_live_xxxxxxxxxxxxx

# Server Configuration
PORT=5000

# Email Configuration (existing)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_app_password

# Encryption Key
ENCRYPTION_KEY=0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef
```

#### 1.3 Get Sandbox API Credentials

1. Visit https://developer.sandbox.co.in/
2. Sign up for a free account
3. Go to Dashboard → API Keys
4. Generate new API key and secret
5. Copy to `.env` file

#### 1.4 Database Migration

The User model has been updated with new KYC fields:
```javascript
aadhaarHash: String          // SHA-256 hash of Aadhaar
kycRejectionReason: String   // Reason if rejected
tempKycData: Object          // Temporary OTP data
```

No migration needed if using MongoDB - new fields will be created on first save.

#### 1.5 Test Backend

```bash
npm start
# or
npm run dev
```

Server should start on `http://localhost:5000`

Test KYC endpoint:
```bash
curl -X POST http://localhost:5000/api/kyc/generate-otp \
  -H "Content-Type: application/json" \
  -d '{"aadhaarNumber": "123456789012"}'
```

### Phase 2: Frontend Setup

#### 2.1 Install Dependencies
```bash
cd frontend
npm install
```

#### 2.2 Configure Environment Variables

Create or edit `.env` (Vite format with `VITE_` prefix):
```env
VITE_API_URL=http://localhost:5000/api
VITE_ENV=development
```

#### 2.3 Start Frontend

```bash
npm run dev
# or
npm start
```

Frontend should start on `http://localhost:5173` (Vite) or `http://localhost:3000` (CRA)

#### 2.4 Test Frontend

1. Navigate to http://localhost:5173 or http://localhost:3000
2. Click "Sign in"
3. You should see the updated login page with KYC notice
4. Try logging in (you need pre-existing user)

### Phase 3: Testing

#### 3.1 Manual Testing Flow

**Test Scenario: New User Registration + KYC**

1. Register new user
   ```bash
   POST http://localhost:5000/api/auth/register
   {
     "email": "testuser@example.com",
     "password": "TestPassword123",
     "phone": "9876543210",
     "fullName": "Test User",
     "role": "user"
   }
   ```

2. Login with new user
   ```bash
   POST http://localhost:5000/api/auth/login
   {
     "email": "testuser@example.com",
     "password": "TestPassword123"
   }
   ```
   Response should indicate KYC is required

3. Frontend shows KYC modal

4. Enter test Aadhaar number
   - For sandbox testing: Contact Sandbox support for test numbers
   - Or use real Aadhaar (OTP will be sent to registered number)

5. Receive and enter OTP

6. Verify successful completion

#### 3.2 Testing with Postman

1. Import the provided Postman collection
2. Update environment variables with:
   - `api_url`: http://localhost:5000/api
   - `jwt_token`: (from login response)
3. Test each endpoint

#### 3.3 Error Scenario Testing

**Scenario 1: Invalid Aadhaar Format**
```json
{
  "aadhaarNumber": "123"
}
```
Expected: 400 error with "Invalid Aadhaar number format"

**Scenario 2: Invalid OTP**
```json
{
  "transactionId": "xxx",
  "referenceId": 123,
  "otp": "123456"
}
```
Expected: 400 error with "Invalid OTP"

**Scenario 3: Expired Transaction**
- Wait > 10 minutes
- Try to verify OTP
- Expected: 400 error with "OTP expired"

#### 3.4 Admin Testing

**List Pending KYC Requests**
```bash
GET http://localhost:5000/api/kyc/requests?status=pending
Header: Authorization: Bearer <admin_jwt_token>
```

**Approve KYC**
```bash
PUT http://localhost:5000/api/kyc/status
Header: Authorization: Bearer <admin_jwt_token>
{
  "userId": "user_id",
  "status": "verified",
  "reason": "Approved by admin"
}
```

## Deployment

### Production Environment Setup

#### 1. Backend Deployment (Node.js + Express)

**Option 1: Railway.app (Recommended for Beginners)**
```bash
1. Install Railway CLI
2. Initialize Railway project
3. Deploy:
   railway up
```

**Option 2: Heroku**
```bash
1. Create Heroku account
2. Install Heroku CLI
3. Login: heroku login
4. Create app: heroku create legalvault-kyc
5. Set environment: heroku config:set SANDBOX_API_KEY=xxx
6. Deploy: git push heroku main
```

**Option 3: AWS EC2**
```bash
1. Launch EC2 instance
2. Install Node.js, MongoDB
3. Clone repository
4. Setup environment variables
5. Use PM2 for process management
6. Setup Nginx reverse proxy
7. Install SSL certificate
```

#### 2. Frontend Deployment

**Option 1: Vercel (Recommended)**
```bash
1. npm install -g vercel
2. vercel
3. Select project settings
4. Deploy
```

**Option 2: Netlify**
```bash
1. npm run build
2. Deploy dist/ folder to Netlify
3. Set environment variables in Netlify dashboard
```

**Option 3: AWS S3 + CloudFront**
```bash
1. npm run build
2. Upload dist/ to S3
3. Setup CloudFront distribution
4. Configure custom domain
```

### Production Environment Variables

**.env (Backend)**
```dotenv
NODE_ENV=production
PORT=5000
MONGO_URI=<production_mongodb_uri>
JWT_SECRET=<strong_random_secret>
SANDBOX_API_KEY=<production_key>
SANDBOX_API_SECRET=<production_secret>
LOG_LEVEL=info
CORS_ORIGIN=https://yourdomain.com
```

**.env (Frontend - Vite format)**
```env
VITE_API_URL=https://api.yourdomain.com
VITE_ENV=production
VITE_VERSION=1.0.0
```

## Monitoring & Maintenance

### 1. Monitor API Health
```bash
GET https://api.yourdomain.com/api/health
```

### 2. Check Logs
Backend:
```bash
pm2 logs
# or
journalctl -u legalvault -f
```

### 3. Database Backups
```bash
# Backup MongoDB
mongodump --uri="mongodb+srv://..." --out=./backup

# Restore
mongorestore --uri="mongodb+srv://..." ./backup
```

### 4. Performance Metrics
- Monitor API response times
- Track KYC success/failure rates
- Monitor Sandbox API errors
- Check JWT token validation times

## Security Checklist

- [ ] HTTPS enabled on all endpoints
- [ ] JWT secret strong and unique
- [ ] API keys rotated regularly
- [ ] Rate limiting enabled
- [ ] CORS properly configured
- [ ] SQL injection prevention (using Mongoose)
- [ ] XSS protection enabled
- [ ] CSRF tokens implemented
- [ ] Sensitive data encrypted
- [ ] Security headers configured
- [ ] Regular security audits scheduled

## Troubleshooting

### Issue: "SANDBOX_API_KEY not found"
**Solution:** 
1. Check `.env` file exists
2. Verify environment variables are loaded
3. Check spelling: `SANDBOX_API_KEY` not `SANDBOX_KEY`

### Issue: "Cannot GET /api/kyc/generate-otp"
**Solution:**
1. Verify KYC routes are registered in server.js
2. Check route path matches exactly
3. Ensure bodyParser middleware is enabled

### Issue: "CORS error in frontend"
**Solution:**
1. Check CORS middleware in backend
2. Update CORS_ORIGIN in environment variables
3. Verify frontend API URL is correct

### Issue: "OTP not received"
**Solution:**
1. Verify Aadhaar number is registered with UIDAI
2. Check mobile number is correct
3. Verify Sandbox API credentials are valid
4. Check network connectivity

### Issue: "TypeError: kycService is not defined"
**Solution:**
1. Import kycService: `import kycService from '../services/kycService'`
2. Check file path is correct
3. Verify file exists at specified location

## API Documentation

### Generate OTP
```
POST /api/kyc/generate-otp
Content-Type: application/json

Request:
{
  "aadhaarNumber": "123456789012",
  "consent": "Y",
  "reason": "kyc_verification"
}

Response (200):
{
  "success": true,
  "message": "OTP sent successfully",
  "transactionId": "fad04935-d568-4830-a650-7abd4ecec507",
  "referenceId": 1234567,
  "aadhaarLastFour": "9012",
  "expiresIn": 600
}
```

### Verify OTP
```
POST /api/kyc/verify-otp
Content-Type: application/json

Request:
{
  "transactionId": "fad04935-d568-4830-a650-7abd4ecec507",
  "referenceId": 1234567,
  "otp": "123456"
}

Response (200):
{
  "success": true,
  "message": "KYC verified successfully",
  "user": {
    "id": "user_id",
    "email": "user@example.com",
    "fullName": "John Doe",
    "kycStatus": "verified",
    "kycExpiry": "2027-02-06T..."
  }
}
```

### Get KYC Status
```
GET /api/kyc/status
Authorization: Bearer <jwt_token>

Response (200):
{
  "success": true,
  "kycStatus": "verified",
  "kycVerifiedAt": "2026-02-06T...",
  "kycExpiry": "2027-02-06T...",
  "isExpired": false
}
```

## Support & Resources

- **Sandbox API Docs:** https://developer.sandbox.co.in/api-reference/kyc/overview
- **GitHub Repository:** [Your Repo URL]
- **Issue Tracker:** [Your Issue URL]
- **Documentation:** See README.md files in backend/ and frontend/

## Version History

| Version | Date | Changes |
|---------|------|---------|
| 1.0.0 | 2026-02-06 | Initial Aadhaar KYC integration |
| - | - | Support for login with KYC |
| - | - | Admin KYC management |
| - | - | Blockchain KYC verification logging |

## License

Government of India - Ministry of Law & Justice
[Licensed under appropriate license]
