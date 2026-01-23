# IPFS Document Upload Setup Guide

## Overview

This guide explains the new IPFS document upload feature that allows logged-in users to upload documents to IPFS storage, receive document CIDs, and store them in their user profile.

## New Files Created

### 1. **ipfsService.js** (`backend/services/ipfsService.js`)

Core service for IPFS operations. Provides functions for:

- `uploadFileToIPFS(fileBuffer, fileName, fileType)` - Upload file to IPFS, returns CID
- `retrieveFileFromIPFS(cid)` - Download file from IPFS by CID
- `verifyFileOnIPFS(cid)` - Check if file exists on IPFS
- `getFileInfo(cid)` - Get file metadata from IPFS
- `pinFileOnIPFS(cid)` - Pin file for persistence
- `unpinFileFromIPFS(cid)` - Unpin file from IPFS
- `getIPFSGatewayUrl(cid)` - Generate gateway URL for CID

### 2. **documentUploadController.js** (`backend/controllers/documentUploadController.js`)

Main controller with the following endpoints:

- `uploadDocument()` - Upload document and store CID in user model
- `getUserDocuments()` - Get all documents for logged-in user
- `getDocumentByCID()` - Get specific document details
- `downloadDocument()` - Download document from IPFS
- `deleteDocument()` - Remove document from user's array
- `updateDocumentMetadata()` - Update document description
- `verifyDocumentIntegrity()` - Verify document still exists on IPFS

### 3. **documentRoutes.js** (`backend/routes/documentRoutes.js`)

Express routes file connecting all endpoints. All routes require authentication.

## Modified Files

### 1. **User.js** (Model)

Added `documents` array to store uploaded documents:

```javascript
documents: [
  {
    cid: String, // IPFS Content Identifier
    fileName: String, // Original file name
    fileType: String, // MIME type
    fileSize: Number, // File size in bytes
    hash: String, // SHA-256 hash of file
    uploadedAt: Date, // Upload timestamp
    description: String, // User's description
    status: String, // 'pending', 'confirmed', or 'failed'
    ipfsUrl: String, // Full IPFS gateway URL
  },
];
```

### 2. **fileMiddleware.js**

Enhanced with two middleware functions:

- `evidenceUploadMiddleware` - For evidence uploads (field: 'evidence')
- `documentUploadMiddleware` - For document uploads (field: 'document')

Added support for additional file types:

- DOC, DOCX (Word documents)
- XLS, XLSX (Excel spreadsheets)
- TXT (Text files)
- ZIP, RAR (Compressed archives)

## Environment Variables Required

Add these to your `.env` file:

```env
# IPFS Configuration
IPFS_API_URL=http://localhost:5001
IPFS_GATEWAY_URL=https://gateway.pinata.cloud/ipfs
```

Or use local IPFS node:

```env
IPFS_API_URL=http://127.0.0.1:5001
IPFS_GATEWAY_URL=http://127.0.0.1:8080/ipfs
```

## Installation Steps

### 1. Install Dependencies

```bash
cd backend
npm install form-data  # If not already installed
```

### 2. Update server.js

Add the document routes to your Express app:

```javascript
const documentRoutes = require("./routes/documentRoutes");

// Add this line in your app configuration section
app.use("/api/documents", documentRoutes);
```

### 3. Configure IPFS

You have two options:

**Option A: Local IPFS Node**

```bash
# Install IPFS Desktop or use ipfs-cli
ipfs init
ipfs daemon
```

**Option B: Pinata (Cloud IPFS)**

1. Sign up at https://pinata.cloud
2. Update environment variables with your Pinata gateway URL

### 4. Test the Setup

```bash
# Run tests
npm test
```

## API Endpoints

### Upload Document

```bash
POST /api/documents/upload
Content-Type: multipart/form-data

Headers:
- Authorization: Bearer <JWT_TOKEN>

Body:
- document: <file> (binary)
- description: "Optional description" (optional)

Response:
{
  "success": true,
  "message": "Document uploaded successfully to IPFS",
  "data": {
    "cid": "QmXxxx...",
    "fileName": "document.pdf",
    "fileType": "application/pdf",
    "fileSize": 1024000,
    "hash": "sha256hash...",
    "ipfsUrl": "https://gateway.pinata.cloud/ipfs/QmXxxx...",
    "uploadedAt": "2024-01-22T10:30:00Z",
    "description": "Optional description",
    "status": "confirmed"
  }
}
```

### Get All User Documents

```bash
GET /api/documents

Headers:
- Authorization: Bearer <JWT_TOKEN>

Response:
{
  "success": true,
  "message": "Documents retrieved successfully",
  "data": {
    "documents": [
      {
        "cid": "QmXxxx...",
        "fileName": "document.pdf",
        "fileType": "application/pdf",
        "fileSize": 1024000,
        "hash": "sha256hash...",
        "uploadedAt": "2024-01-22T10:30:00Z",
        "description": "My document",
        "status": "confirmed",
        "ipfsUrl": "https://gateway.pinata.cloud/ipfs/QmXxxx..."
      }
    ],
    "totalDocuments": 1
  }
}
```

### Get Document by CID

```bash
GET /api/documents/QmXxxx...

Headers:
- Authorization: Bearer <JWT_TOKEN>

Response:
{
  "success": true,
  "message": "Document details retrieved successfully",
  "data": {
    "cid": "QmXxxx...",
    "fileName": "document.pdf",
    "fileType": "application/pdf",
    "fileSize": 1024000,
    "hash": "sha256hash...",
    "uploadedAt": "2024-01-22T10:30:00Z",
    "description": "My document",
    "status": "confirmed",
    "ipfsUrl": "https://gateway.pinata.cloud/ipfs/QmXxxx..."
  }
}
```

### Download Document

```bash
GET /api/documents/download/QmXxxx...

Headers:
- Authorization: Bearer <JWT_TOKEN>

Response:
- Binary file data
- Headers:
  - Content-Type: application/pdf (or appropriate type)
  - Content-Disposition: attachment; filename="document.pdf"
  - X-Document-CID: QmXxxx...
  - X-Document-Hash: sha256hash...
```

### Delete Document

```bash
DELETE /api/documents/QmXxxx...

Headers:
- Authorization: Bearer <JWT_TOKEN>

Response:
{
  "success": true,
  "message": "Document deleted successfully",
  "data": {
    "cid": "QmXxxx...",
    "fileName": "document.pdf",
    "deletedAt": "2024-01-22T10:35:00Z"
  }
}
```

### Update Document Metadata

```bash
PATCH /api/documents/QmXxxx...
Content-Type: application/json

Headers:
- Authorization: Bearer <JWT_TOKEN>

Body:
{
  "description": "Updated description"
}

Response:
{
  "success": true,
  "message": "Document metadata updated successfully",
  "data": {
    "cid": "QmXxxx...",
    "fileName": "document.pdf",
    "fileType": "application/pdf",
    "fileSize": 1024000,
    "hash": "sha256hash...",
    "uploadedAt": "2024-01-22T10:30:00Z",
    "description": "Updated description",
    "status": "confirmed",
    "ipfsUrl": "https://gateway.pinata.cloud/ipfs/QmXxxx..."
  }
}
```

### Verify Document Integrity

```bash
POST /api/documents/verify/QmXxxx...

Headers:
- Authorization: Bearer <JWT_TOKEN>

Response:
{
  "success": true,
  "message": "Document integrity verified successfully",
  "data": {
    "cid": "QmXxxx...",
    "fileName": "document.pdf",
    "isValid": true,
    "hash": "sha256hash...",
    "verifiedAt": "2024-01-22T10:40:00Z"
  }
}
```

## File Size and Type Limits

**Supported File Types:**

- Images: JPEG, PNG
- Documents: PDF, DOC, DOCX, XLS, XLSX, TXT
- Media: MP4, MP3, WAV
- Archives: ZIP, RAR

**File Size Limit:** 100MB per file

## Data Flow

1. User uploads document via multipart/form-data
2. File is received by `documentUploadMiddleware`
3. `uploadDocument()` controller validates file
4. File is uploaded to IPFS via `uploadFileToIPFS()`
5. IPFS returns CID (Content Identifier)
6. CID and metadata stored in User model's `documents` array
7. User receives CID and IPFS gateway URL
8. Document can be downloaded anytime using CID

## Security Features

- **Authentication Required:** All endpoints require valid JWT token
- **User Isolation:** Users can only access their own documents
- **File Validation:**
  - File type whitelist enforced
  - File size limited to 100MB
  - MIME type validation
- **Hash Verification:** SHA-256 hash computed for each file
- **Activity Logging:** All document operations logged to user's activity log
- **IPFS Pinning:** Files pinned on IPFS for persistence

## Error Handling

All endpoints return consistent error responses:

```javascript
{
  "success": false,
  "message": "Error description here"
}
```

Common error codes:

- `400` - Bad request (missing file, invalid data)
- `403` - Forbidden (access denied)
- `404` - Not found (user or document not found)
- `500` - Server error (IPFS unavailable, etc.)

## Performance Considerations

- **Upload Time:** Depends on file size and IPFS network speed (typically 5-30 seconds)
- **Download Time:** Similar to upload, depends on file availability
- **Storage:** No local storage used (memory buffer only)
- **Scalability:** IPFS handles distribution automatically

## Troubleshooting

### IPFS Connection Error

- Ensure IPFS node is running: `ipfs daemon`
- Check `IPFS_API_URL` environment variable
- Verify firewall allows port 5001

### File Upload Fails

- Check file size (max 100MB)
- Verify file type is supported
- Check available disk space

### CID Not Found

- Ensure file was successfully uploaded
- Check gateway URL configuration
- Verify IPFS node has the content

## Future Enhancements

- [ ] Multiple file batch upload
- [ ] Document encryption before upload
- [ ] Version control for documents
- [ ] Document sharing between users
- [ ] Blockchain integration for immutability
- [ ] Document preview generation
- [ ] Full-text search across documents
- [ ] Document expiration/retention policies

## Support

For issues or questions, refer to:

- IPFS Documentation: https://docs.ipfs.io
- Pinata Documentation: https://docs.pinata.cloud
- Project GitHub: [Your repository]
