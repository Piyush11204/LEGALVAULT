Now I have comprehensive information about the KYC collection. Let me create detailed API documentation:

 # KYC API Integration Documentation

## Overview
The Sandbox KYC API provides comprehensive identity verification services across multiple data sources in India. This collection contains **20 endpoints** organized into 6 main categories.

**Base URL:** `{{baseUrl}}` (configured via environment variable)

---

## Authentication

All API requests require the following headers:

```
x-api-key: {{api_key}}
Authorization: {{access_token}}
x-api-version: {{version}}
```

### Getting Started
1. First, authenticate using the **Authentication** collection to obtain your `access_token`
2. Set up environment variables: `baseUrl`, `api_key`, `api_secret`, `version`
3. Use the token in subsequent KYC API calls

---

## API Categories

### 1. **Aadhaar Verification** (4 endpoints)

#### a) Aadhaar Offline e-KYC - Generate OTP
**Endpoint:** `POST {{baseUrl}}/kyc/aadhaar/okyc/otp`

**Request Body:**
```json
{
  "@entity": "in.co.sandbox.kyc.aadhaar.okyc.otp.request",
  "aadhaar_number": "{{aadhaar_number}}",
  "consent": "{{consent}}",
  "reason": "{{reason}}"
}
```

**Response (200 - Success):**
```json
{
  "code": 200,
  "timestamp": 1770361869101,
  "data": {
    "@entity": "in.co.sandbox.kyc.aadhaar.okyc.otp.response",
    "reference_id": 70771008,
    "message": "OTP sent successfully"
  },
  "transaction_id": "bd029192-a8b3-4b3a-91d8-3dc1207c1df0"
}
```

**Note:** Save the `reference_id` for the next step (automatically saved to `{{ref_id}}`)

---

#### b) Aadhaar Offline e-KYC - Verify OTP
**Endpoint:** `POST {{baseUrl}}/kyc/aadhaar/okyc/verify`

**Request Body:**
```json
{
  "@entity": "in.co.sandbox.kyc.aadhaar.okyc.request",
  "reference_id": "{{reference_id}}",
  "otp": "{{otp}}"
}
```

**Response:** Returns complete Aadhaar details including name, address, photo, etc.

---

#### c) Aadhaar Verification
**Endpoint:** `POST {{baseUrl}}/kyc/aadhaar/verify`

Direct verification without OTP flow.

---

#### d) Aadhaar Advanced Verification
**Endpoint:** `POST {{baseUrl}}/kyc/aadhaar/advanced/verify`

Enhanced verification with additional data points.

---

### 2. **PAN Verification** (5 endpoints)

#### a) PAN Verification
**Endpoint:** `POST {{baseUrl}}/kyc/pan/verify`

**Request Body:**
```json
{
  "@entity": "in.co.sandbox.kyc.pan.request",
  "pan": "{{pan}}",
  "consent": "{{consent}}",
  "reason": "{{reason}}"
}
```

#### b) PAN Comprehensive
**Endpoint:** `POST {{baseUrl}}/kyc/pan/comprehensive`

Returns detailed PAN information including linked Aadhaar status.

#### c) PAN Advanced
**Endpoint:** `POST {{baseUrl}}/kyc/pan/advanced`

#### d) PAN to GST
**Endpoint:** `POST {{baseUrl}}/kyc/pan/gstin`

Links PAN to GSTIN records.

#### e) PAN Lite
**Endpoint:** `POST {{baseUrl}}/kyc/pan/lite`

Basic PAN validation.

---

### 3. **Bank Account Verification** (3 endpoints)

#### a) Bank Account Verification
**Endpoint:** `POST {{baseUrl}}/kyc/bank_account/verify`

**Request Body:**
```json
{
  "@entity": "in.co.sandbox.kyc.bank_account.request",
  "account_number": "{{account_number}}",
  "ifsc": "{{ifsc}}",
  "consent": "{{consent}}",
  "reason": "{{reason}}"
}
```

#### b) Bank Account Advanced
**Endpoint:** `POST {{baseUrl}}/kyc/bank_account/advanced`

#### c) Penny Drop Verification
**Endpoint:** `POST {{baseUrl}}/kyc/bank_account/penny_drop`

Verifies account by initiating a small transaction.

---

### 4. **MCA (Ministry of Corporate Affairs)** (4 endpoints)

#### a) CIN Verification
**Endpoint:** `POST {{baseUrl}}/kyc/mca/cin`

Verifies Company Identification Number.

#### b) DIN Verification
**Endpoint:** `POST {{baseUrl}}/kyc/mca/din`

Verifies Director Identification Number.

#### c) Company Search
**Endpoint:** `POST {{baseUrl}}/kyc/mca/company/search`

#### d) Company Master Data
**Endpoint:** `POST {{baseUrl}}/kyc/mca/company/master`

---

### 5. **DigiLocker** (2 endpoints)

#### a) Generate DigiLocker URL
**Endpoint:** `POST {{baseUrl}}/kyc/digilocker/url`

Creates a DigiLocker authentication URL for document access.

#### b) Fetch DigiLocker Documents
**Endpoint:** `POST {{baseUrl}}/kyc/digilocker/fetch`

Retrieves documents after user authorization.

---

### 6. **EntityLocker** (2 endpoints)

#### a) Generate EntityLocker URL
**Endpoint:** `POST {{baseUrl}}/kyc/entitylocker/url`

#### b) Fetch EntityLocker Documents
**Endpoint:** `POST {{baseUrl}}/kyc/entitylocker/fetch`

---

## Required Environment Variables

Set these in your Postman environment:

| Variable | Description | Example |
|----------|-------------|---------|
| `baseUrl` | API base URL | `https://api.sandbox.co.in` |
| `api_key` | Your API key | `your-api-key` |
| `access_token` | Bearer token from auth | `Bearer xyz...` |
| `version` | API version | `1.0` |
| `aadhaar_number` | Test Aadhaar number | `123456789012` |
| `pan` | Test PAN | `ABCDE1234F` |
| `consent` | User consent flag | `Y` |
| `reason` | Reason for verification | `KYC verification` |

---

## Common Workflow: Aadhaar Verification

1. **Generate OTP**: Call `/kyc/aadhaar/okyc/otp` with Aadhaar number
2. **Capture reference_id**: Save from response (auto-saved to `{{ref_id}}`)
3. **Verify OTP**: Call `/kyc/aadhaar/okyc/verify` with reference_id and OTP
4. **Process KYC Data**: Use the returned information

---

## Error Handling

**Common Status Codes:**
- `200` - Success
- `400` - Bad Request (invalid parameters)
- `401` - Unauthorized (invalid/expired token)
- `503` - Service Unavailable (source system down)

**Example Error Response:**
```json
{
  "code": 503,
  "message": "Source Unavailable",
  "transaction_id": "..."
}
```

---

## Best Practices

1. **Always include consent and reason** in your requests for compliance
2. **Store reference_id** from OTP generation for verification step
3. **Handle 503 errors** gracefully - source systems may be temporarily unavailable
4. **Refresh access_token** when you receive 401 errors
5. **Use appropriate verification level** (basic/advanced/comprehensive) based on your needs

---

## Next Steps

1. **Set up your environment** with the required variables
2. **Test authentication** to get your access token
3. **Try the Aadhaar OTP flow** as a starting point
4. **Integrate error handling** for production use
5. **Review rate limits** and quotas with Sandbox team

---

**Collection Link:** [KYC Collection](collection/29708799-ca7746f1-cf58-4016-94d8-1ce35db86972)

**Need Help?** Check the saved examples in each request for more response variations and edge cases.

---

This documentation covers all 20 endpoints in your KYC collection. You can share this with your copilot or development team for integration. Would you like me to:
- Generate code snippets in a specific language (Python, JavaScript, etc.)?
- Create a Postman Flow to automate the verification workflows?
- Export this collection for your team to import?

