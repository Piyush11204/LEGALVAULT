# Wallet Linking - Debugging Guide

## Issue: 400 Bad Request on POST /api/wallet/link

This guide helps you identify and fix wallet linking errors.

## What Changed

We've added comprehensive logging to both frontend and backend to help debug the issue. Now you should be able to see:

1. **Frontend Console Logs:**
   - `getLoginPayload called for address: 0x...`
   - `Verification payload stored: { message, nonce, timestamp, address }`
   - `doLogin called with params: {...}`
   - `Linking wallet with: { walletAddress, signature, message }`
   - Error details showing exactly what was received

2. **Backend Console Logs:**
   - `linkUserWallet called with: {...}`
   - `Verifying signature with: {...}`
   - `Signature verification result: true/false`
   - `linkWallet called with: {...}`
   - Detailed error messages if anything fails

## Common Issues & Solutions

### 1. ❌ "Invalid wallet address format"

**Error:** `Invalid wallet address format. Got: 0x...`

**Causes:**

- Wallet address is not 42 characters (0x + 40 hex chars)
- Contains invalid hex characters
- Has leading/trailing spaces

**Solution:**

```javascript
// Check format in browser console:
console.log(walletAddress.length); // Should be 42
console.log(/^0x[a-fA-F0-9]{40}$/.test(walletAddress)); // Should be true
```

### 2. ❌ "Signature and message are required"

**Causes:**

- Message wasn't stored properly in `verificationPayloadRef`
- `getLoginPayload` wasn't called before `doLogin`
- Thirdweb auth flow skipped a step

**What to check:**

```
Frontend Console should show:
1. "getLoginPayload called for address: 0x..."
2. "Verification payload stored: { message: "...", nonce: "...", ... }"
3. "doLogin called with params: { address: "0x...", signature: "0x..." }"
```

If step 2 is missing, the payload wasn't stored correctly.

### 3. ❌ "Invalid signature - wallet ownership cannot be verified"

**Causes:**

- Signature doesn't match the message
- Thirdweb signed a different message format
- Message was modified after signing

**What to check:**

```
Backend Console should show:
- verifySignature called
- Signature verification result: false
- expected: 0x... (provided wallet)
- recovered: 0x... (recovered from signature)
```

If these don't match, the signature is invalid.

### 4. ❌ "Wallet already linked to this account"

**Solution:** Use a different wallet address

### 5. ❌ "This wallet is already linked to another account"

**Solution:** This wallet is already linked to a different user. Use a new wallet.

---

## Debugging Steps

### Step 1: Check Browser Console

Open browser DevTools (F12) → Console and look for these messages:

```
✓ Should see: "getLoginPayload called for address: 0x..."
✓ Should see: "Verification payload stored: {...}"
✓ Should see: "doLogin called with params: {...}"
✓ Should see: "Linking wallet with: {...}"
```

If you don't see all of these in order, the auth flow isn't working correctly.

### Step 2: Check Backend Server Logs

In your backend terminal, you should see:

```
linkUserWallet called with: {
  walletAddress: '0x...',
  signature: '0x...',
  message: '...',
  label: 'My MetaMask Wallet',
  userId: '507f1f77bcf86cd799439011'
}

verifySignature called
Signature verification result: true/false

linkWallet called with: {...}
```

### Step 3: Network Inspection

Open DevTools → Network tab:

1. Find the `POST` request to `/api/wallet/link`
2. Click on it
3. Check the **Request** tab:
   ```json
   {
     "walletAddress": "0x...",
     "signature": "0x...",
     "message": "...",
     "label": null
   }
   ```
4. Check the **Response** tab for error details:
   ```json
   {
     "success": false,
     "message": "Specific error message",
     "details": "Full error stack (in development)"
   }
   ```

---

## Step-by-Step Connection Flow

### Happy Path (Should work)

```
1. User clicks "Connect Wallet" button in UI
   ↓
2. User selects wallet (MetaMask, etc.)
   ↓
3. thirdweb calls getLoginPayload({ address: "0x..." })
   ↓
4. Frontend calls generateVerificationMessage(address)
   ↓ (HTTP request to backend)
5. Backend generates message with nonce & timestamp
   ↓ (HTTP response)
6. Frontend stores message in verificationPayloadRef
   ↓
7. thirdweb shows "Sign message" prompt to user wallet
   ↓
8. User signs the message in their wallet
   ↓
9. thirdweb calls doLogin({ address: "0x...", signature: "0x..." })
   ↓
10. Frontend retrieves message from verificationPayloadRef
    ↓
11. Frontend calls linkUserWallet(address, signature, message)
    ↓ (HTTP request to backend)
12. Backend verifies signature
    ↓
13. Backend saves wallet to user account
    ↓ (HTTP response - success!)
14. Frontend shows "Wallet linked successfully"
```

---

## What You Need to Check

Before running the linking flow:

1. **Authentication:**
   - ✓ User must be logged in (have valid JWT token in localStorage)
   - ✓ Token should be in Authorization header: `Bearer <token>`

2. **Wallet:**
   - ✓ Wallet must be installed in browser (MetaMask, etc.)
   - ✓ Wallet must be connected in user's account
   - ✓ Wallet address must be valid Ethereum address format

3. **Backend:**
   - ✓ ethers v6 package is installed: `npm ls ethers`
   - ✓ JWT_SECRET is set in .env
   - ✓ MongoDB connection is working

4. **Frontend:**
   - ✓ VITE_API_BASE_URL is set correctly in .env
   - ✓ localStorage has valid token from login

---

## Testing the API Directly

You can test the wallet linking API using cURL to isolate issues:

### Get Verification Message

```bash
curl -X POST http://localhost:5000/api/wallet/generate-verification \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "walletAddress": "0x742d35Cc6634C0532925a3b844Bc9e7595f1e9c1"
  }'
```

Response:

```json
{
  "success": true,
  "message": "Verification message generated successfully",
  "data": {
    "message": "Connect Wallet to LegalVault\n\n...",
    "nonce": "a1b2c3d4e5f6...",
    "timestamp": "2024-02-08T10:30:00Z",
    "address": "0x742d35cc6634c0532925a3b844bc9e7595f1e9c1"
  }
}
```

### Link Wallet (with signature from wallet)

```bash
curl -X POST http://localhost:5000/api/wallet/link \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "walletAddress": "0x742d35Cc6634C0532925a3b844Bc9e7595f1e9c1",
    "signature": "0x...",
    "message": "Connect Wallet to LegalVault...",
    "label": "My Wallet"
  }'
```

---

## Environment Checklist

**Backend .env:**

```
JWT_SECRET=your_secret_key
MONGODB_URI=mongodb://localhost:27017/legalvault
NODE_ENV=development
```

**Frontend .env.local or .env:**

```
VITE_API_BASE_URL=http://localhost:5000/api
```

---

## Still Having Issues?

1. **Check server is running:**

   ```bash
   curl http://localhost:5000/api/health
   ```

2. **Check ethers is installed:**

   ```bash
   cd backend
   npm ls ethers
   ```

3. **Check token is valid:**

   ```bash
   # In browser console:
   console.log(localStorage.getItem('token'));
   ```

4. **Check wallet address format:**

   ```javascript
   // In browser console:
   const addr = "0x742d35Cc6634C0532925a3b844Bc9e7595f1e9c1";
   console.log(/^0x[a-fA-F0-9]{40}$/.test(addr)); // Should be true
   ```

5. **Restart services:**

   ```bash
   # Terminal 1 - Backend
   cd backend
   npm run dev

   # Terminal 2 - Frontend
   cd frontend
   npm run dev
   ```

---

**Last Updated:** February 2026
**Debug Version:** 1.1
