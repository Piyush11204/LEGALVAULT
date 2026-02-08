# Wallet API - Quick Reference

## Base URL

```
http://localhost:5000/api/wallet
```

## Authentication

All endpoints except `POST /verify-ownership` require:

```
Authorization: Bearer <JWT_TOKEN>
```

---

## Endpoints

### 1. Generate Verification Message

**Generate a message for user to sign with wallet**

```http
POST /generate-verification
```

#### Request

```json
{
  "walletAddress": "0x742d35Cc6634C0532925a3b844Bc9e7595f1e9c1"
}
```

#### Response (200 OK)

```json
{
  "success": true,
  "message": "Connect Wallet to LegalVault\n\nEmail: user@example.com\nWallet: 0x742d...\nNonce: a1b2c3d4e5f6...\nTimestamp: 2024-02-08T10:30:00Z\n\nBy signing...",
  "data": {
    "message": "...",
    "nonce": "a1b2c3d4e5f6",
    "timestamp": "2024-02-08T10:30:00Z",
    "address": "0x742d35cc6634c0532925a3b844bc9e7595f1e9c1"
  }
}
```

---

### 2. Link Wallet to Account

**Link a verified wallet to user's account**

```http
POST /link
```

#### Request

```json
{
  "walletAddress": "0x742d35Cc6634C0532925a3b844Bc9e7595f1e9c1",
  "signature": "0x...",
  "message": "...",
  "label": "My MetaMask Wallet"
}
```

#### Response (200 OK)

```json
{
  "success": true,
  "message": "Wallet linked successfully",
  "data": {
    "walletAddress": "0x742d35cc6634c0532925a3b844bc9e7595f1e9c1",
    "linkedWallets": 1,
    "primaryWallet": "0x742d35cc6634c0532925a3b844bc9e7595f1e9c1"
  }
}
```

#### Errors

```json
{
  "success": false,
  "message": "Invalid signature - wallet ownership cannot be verified"
}
```

---

### 3. Get Linked Wallets

**Retrieve all wallets linked to current user**

```http
GET /linked-wallets
```

#### Response (200 OK)

```json
{
  "success": true,
  "data": {
    "linkedWallets": [
      {
        "address": "0x742d35cc6634c0532925a3b844bc9e7595f1e9c1",
        "label": "My MetaMask Wallet",
        "isVerified": true,
        "linkedAt": "2024-02-08T10:30:00Z",
        "lastUsedAt": "2024-02-08T10:35:00Z",
        "Chain": "sepolia"
      },
      {
        "address": "0x1234567890abcdef1234567890abcdef12345678",
        "label": "Hardware Wallet",
        "isVerified": true,
        "linkedAt": "2024-02-07T15:20:00Z",
        "lastUsedAt": "2024-02-07T15:25:00Z",
        "Chain": "sepolia"
      }
    ],
    "primaryWallet": "0x742d35cc6634c0532925a3b844bc9e7595f1e9c1",
    "verificationStatus": "verified"
  }
}
```

---

### 4. Unlink Wallet

**Remove a wallet from user's account**

```http
DELETE /unlink/:walletAddress
```

#### Example

```
DELETE /unlink/0x742d35Cc6634C0532925a3b844Bc9e7595f1e9c1
```

#### Response (200 OK)

```json
{
  "success": true,
  "message": "Wallet unlinked successfully",
  "data": {
    "linkedWallets": 1,
    "primaryWallet": "0x1234567890abcdef1234567890abcdef12345678"
  }
}
```

#### Errors

```json
{
  "success": false,
  "message": "Wallet not found in user's linked wallets"
}
```

---

### 5. Set Primary Wallet

**Set which wallet is the primary/default wallet**

```http
PUT /set-primary
```

#### Request

```json
{
  "walletAddress": "0x1234567890abcdef1234567890abcdef12345678"
}
```

#### Response (200 OK)

```json
{
  "success": true,
  "message": "Primary wallet updated successfully",
  "data": {
    "primaryWallet": "0x1234567890abcdef1234567890abcdef12345678"
  }
}
```

---

### 6. Verify Wallet Ownership (Public)

**Verify wallet ownership using signature - used for wallet-based login**

```http
POST /verify-ownership
```

**Note:** This endpoint does NOT require authentication header.

#### Request

```json
{
  "address": "0x742d35Cc6634C0532925a3b844Bc9e7595f1e9c1",
  "signature": "0x...",
  "message": "..."
}
```

#### Response (200 OK)

```json
{
  "success": true,
  "message": "Wallet verified successfully",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "_id": "507f1f77bcf86cd799439011",
    "email": "user@example.com",
    "role": "lawyer",
    "walletAddress": "0x742d35cc6634c0532925a3b844bc9e7595f1e9c1"
  }
}
```

#### Errors

```json
{
  "success": false,
  "message": "Invalid signature - ownership verification failed",
  "code": "INVALID_SIGNATURE"
}
```

```json
{
  "success": false,
  "message": "Wallet not linked to any account",
  "code": "WALLET_NOT_LINKED"
}
```

---

## Common Error Responses

### 400 Bad Request

```json
{
  "success": false,
  "message": "Invalid wallet address format"
}
```

### 401 Unauthorized

```json
{
  "success": false,
  "message": "Unauthorized - valid token required"
}
```

### 404 Not Found

```json
{
  "success": false,
  "message": "User not found"
}
```

### 429 Too Many Requests

```json
{
  "success": false,
  "message": "Too many requests, please try again later"
}
```

### 500 Internal Server Error

```json
{
  "success": false,
  "message": "Failed to link wallet",
  "error": "Database error occurred"
}
```

---

## Frontend Integration Example

### Using walletAuthService

```javascript
import { walletAuthService } from "../services/walletAuthService";

// Generate verification message
const verifyData = await walletAuthService.generateVerificationMessage(
  "0x742d35Cc6634C0532925a3b844Bc9e7595f1e9c1",
);

// After wallet signs the message
const result = await walletAuthService.addWalletToAccount(
  "0x742d35Cc6634C0532925a3b844Bc9e7595f1e9c1",
  signedSignature,
  verifyData.message,
);

// Get all linked wallets
const wallets = await walletAuthService.getLinkedWallets();

// Set primary wallet
await walletAuthService.setPrimaryWallet(
  "0x742d35Cc6634C0532925a3b844Bc9e7595f1e9c1",
);

// Unlink wallet
await walletAuthService.unlinkWallet(
  "0x742d35Cc6634C0532925a3b844Bc9e7595f1e9c1",
);
```

---

## Security Notes

1. **Never expose private keys** - Users sign messages, not transactions
2. **Message is time-sensitive** - Regenerate if stale (>5 minutes)
3. **Nonce is one-time use** - Each verification generates unique nonce
4. **Signature verification** uses ethers.js standard Ethereum signing
5. **All requests logged** with IP, timestamp, and user agent for audit trail

---

## Rate Limiting

- **Generate Verification:** 10 requests / 15 minutes
- **Link Wallet:** 5 requests / 15 minutes
- **Unlink Wallet:** 5 requests / 15 minutes
- **Verify Ownership:** 10 requests / 15 minutes

---

## Wallet Address Format

All wallet addresses must be:

- Ethereum address format: `0x` + 40 hexadecimal characters
- Example: `0x742d35Cc6634C0532925a3b844Bc9e7595f1e9c1`
- Case-insensitive (internally stored lowercase)

---

**Last Updated:** February 2026
**API Version:** 1.0
