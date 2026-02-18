# Frontend - Aadhaar KYC Integration Guide

## Overview
This document outlines how the frontend integrates with the Aadhaar KYC authentication system using Sandbox Financial Technologies API.

## Components Created

### 1. KYCModal Component (`frontend/src/components/KYCModal.jsx`)

A React modal component that handles the complete Aadhaar KYC verification flow.

**Features:**
- Aadhaar number input with validation
- OTP generation and input
- Real-time validation
- Auto-focus on OTP input fields
- Resend OTP functionality with cooldown
- Error and success messages
- Loading states
- Success confirmation screen

**Props:**
```javascript
<KYCModal
  isOpen={boolean}           // Whether modal is visible
  onClose={function}         // Called when modal closed
  onSuccess={function}       // Called when KYC verification succeeds
  requiresKyc={boolean}      // Whether KYC is mandatory
/>
```

**Usage:**
```jsx
import KYCModal from '../components/KYCModal';

function App() {
  const [showKYC, setShowKYC] = useState(false);

  return (
    <KYCModal
      isOpen={showKYC}
      onClose={() => setShowKYC(false)}
      onSuccess={(data) => {
        console.log('KYC successful:', data);
        // Complete login or redirect
      }}
    />
  );
}
```

### 2. Updated Login Component (`frontend/src/pages/Auth/Login.jsx`)

Enhanced login page with integrated KYC modal.

**Changes Made:**
- Added state management for KYC modal
- Captures user data after password authentication
- Shows KYC modal if user's KYC status is not 'verified'
- Handles KYC success and completes login
- Added KYC information notice

**Flow:**
1. User enters email and password
2. Backend validates credentials
3. If KYC already verified → Direct login
4. If KYC not verified → Show KYC modal
5. User completes Aadhaar verification
6. Automatic redirect to dashboard

### 3. API Service (`frontend/src/services/kycService.js`)

JavaScript service module for all KYC API calls.

**Methods:**
- `generateOtp()` - Generate OTP for Aadhaar
- `verifyOtp()` - Verify OTP and complete verification
- `getKycStatus()` - Get current KYC status
- `getKycRequests()` - Get KYC requests (admin)
- `updateKycStatus()` - Update KYC status (admin)
- `validateAadhaarFormat()` - Validate Aadhaar input
- `validateOtpFormat()` - Validate OTP input
- `maskAadhaar()` - Mask Aadhaar for display

**Usage:**
```javascript
import kycService from '../services/kycService';

// Generate OTP
const response = await kycService.generateOtp('123456789012');
console.log(response.transactionId);

// Verify OTP
const result = await kycService.verifyOtp(
  'transaction-id',
  123456,
  '123456'
);
```

## Integration Steps

### Step 1: Environment Setup

Add to `.env` (note: Vite uses `VITE_` prefix):
```env
VITE_API_URL=http://localhost:5000/api
VITE_ENV=development
```

### Step 2: Login Flow

The login flow now includes optional KYC:

```
User Login
    ↓
Enter email/password
    ↓
Backend authentication
    ↓
Check KYC status
    ├─ If verified → Redirect to dashboard
    └─ If not verified → Show KYC Modal
         ↓
    Enter Aadhaar
         ↓
    Receive OTP
         ↓
    Enter OTP
         ↓
    KYC Complete
         ↓
    Redirect to dashboard
```

### Step 3: Admin KYC Management

Create an admin page for KYC requests:

```jsx
import React, { useState, useEffect } from 'react';
import kycService from '../../services/kycService';

function KYCRequests() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(false);
  const token = localStorage.getItem('token');

  useEffect(() => {
    fetchKycRequests();
  }, []);

  const fetchKycRequests = async () => {
    try {
      setLoading(true);
      const data = await kycService.getKycRequests(token, {
        page: 1,
        limit: 10,
        status: 'pending'
      });
      setRequests(data.kycRequests);
    } catch (error) {
      console.error('Error fetching KYC requests:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (userId) => {
    try {
      await kycService.updateKycStatus(
        token,
        userId,
        'verified',
        'Approved by admin'
      );
      fetchKycRequests(); // Refresh list
    } catch (error) {
      console.error('Error approving KYC:', error);
    }
  };

  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold mb-6">KYC Requests</h1>
      {/* Render KYC requests table */}
    </div>
  );
}

export default KYCRequests;
```

### Step 4: User Profile - Show KYC Status

Add KYC status display to user profile:

```jsx
import React, { useState, useEffect } from 'react';
import kycService from '../../services/kycService';

function UserProfile() {
  const [kycStatus, setKycStatus] = useState(null);
  const token = localStorage.getItem('token');

  useEffect(() => {
    fetchKycStatus();
  }, []);

  const fetchKycStatus = async () => {
    try {
      const data = await kycService.getKycStatus(token);
      setKycStatus(data);
    } catch (error) {
      console.error('Error fetching KYC status:', error);
    }
  };

  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold mb-4">KYC Status</h2>
      {kycStatus && (
        <div>
          <p>Status: {kycStatus.kycStatus}</p>
          {kycStatus.kycExpiry && (
            <p>Expires: {new Date(kycStatus.kycExpiry).toLocaleDateString()}</p>
          )}
          {kycStatus.isExpired && (
            <button onClick={() => {/* Show KYC modal to renew */}}>
              Renew KYC
            </button>
          )}
        </div>
      )}
    </div>
  );
}

export default UserProfile;
```

## API Endpoints Used

### Public Endpoints (No Auth Required)
- `POST /api/kyc/generate-otp` - Generate OTP
- `POST /api/kyc/verify-otp` - Verify OTP

### Protected Endpoints (Auth Required)
- `GET /api/kyc/status` - Get KYC status
- `GET /api/kyc/requests` - Get all KYC requests (admin)
- `PUT /api/kyc/status` - Update KYC status (admin)

## Styling

The KYCModal uses Tailwind CSS classes. Ensure Tailwind CSS is configured in your project.

**Color Scheme:**
- Primary: Orange (#FF6B35 / orange-600)
- Success: Green (emerald-500)
- Error: Red (red-600)
- Warning: Amber (amber-600)
- Info: Blue (blue-600)

## Error Handling

Common errors and how to handle them:

| Error | Message | Action |
|-------|---------|--------|
| Invalid Aadhaar | "Invalid Aadhaar number format" | Show input validation error |
| OTP Expired | "OTP expired" | Provide resend option |
| Invalid OTP | "Invalid OTP" | Clear OTP and ask for retry |
| Network Error | "Network error" | Retry button |
| Session Expired | "Session expired" | Redirect to login |

## Browser Support

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

**Note:** Requires ES6+ support

## Performance Considerations

1. **OTP Input** - Uses ref-based auto-focus for smooth UX
2. **Debouncing** - Prevents multiple submit attempts
3. **Caching** - KYC status cached in localStorage when needed
4. **API Calls** - Minimal API requests with proper error handling

## Testing

### Test with Sandbox Credentials

Using the test Aadhaar numbers provided by Sandbox:
- OTP is typically a 6-digit code sent to registered mobile
- Use the test transaction IDs from Sandbox documentation

### Mock API Response

For development, you can mock the API:

```javascript
// Mock kycService for testing
export const mockKycService = {
  generateOtp: async () => ({
    success: true,
    transactionId: 'test-transaction-id',
    referenceId: 123456,
    aadhaarLastFour: '1234',
    message: 'OTP sent successfully'
  }),
  verifyOtp: async () => ({
    success: true,
    message: 'KYC verified successfully',
    user: {
      id: 'user-id',
      fullName: 'Test User',
      kycStatus: 'verified'
    }
  })
};
```

## Troubleshooting

### Issue: KYC Modal not showing
**Solution:** Check that `showKYCModal` state is properly managed and the `isOpen` prop is true.

### Issue: OTP not received
**Solution:** Verify the Aadhaar number is correct and the mobile number is registered with UIDAI.

### Issue: API calls returning 401
**Solution:** Ensure JWT token is being sent in the Authorization header properly.

### Issue: Modal styling broken
**Solution:** Verify Tailwind CSS is properly configured and the component imports are correct.

## Future Enhancements

1. **Face Recognition** - Add facial verification after OTP
2. **Biometric Auth** - Support fingerprint/iris scanning
3. **Offline KYC** - Support for offline verification
4. **e-Signature** - Electronic signature integration
5. **KYC Renewal** - Automated expiry notifications and renewal

## Security Notes

- Never store actual Aadhaar numbers in localStorage
- Only hash values are stored in backend
- All API calls use HTTPS in production
- JWT tokens have expiry times
- Rate limiting prevents brute force attacks
