# IPFS Document Upload - Integration Checklist

## Files Created ✅

- [x] `backend/services/ipfsService.js` - IPFS operations service
- [x] `backend/controllers/documentUploadController.js` - Document upload controller
- [x] `backend/routes/documentRoutes.js` - API routes for documents
- [x] `backend/IPFS_SETUP_GUIDE.md` - Comprehensive setup documentation

## Files Modified ✅

- [x] `backend/models/User.js` - Added `documents` array field
- [x] `backend/middlewares/fileMiddleware.js` - Added `documentUploadMiddleware`

## Next Steps to Complete Integration

### 1. Update server.js

```javascript
// In your server.js file, add:

const documentRoutes = require("./routes/documentRoutes");

// Add this line in your app configuration (after other route definitions)
app.use("/api/documents", documentRoutes);

// Example location:
// app.use('/api/auth', authRoutes);
// app.use('/api/blogs', BlogsRoutes);
// app.use('/api/documents', documentRoutes);  // <-- ADD THIS LINE
```

### 2. Install Dependencies

```bash
cd backend
npm install form-data
```

The `axios` and other required packages should already be installed from your package.json.

### 3. Configure Environment Variables

Add to your `.env` file:

```env
# IPFS Configuration
IPFS_API_URL=http://localhost:5001
IPFS_GATEWAY_URL=https://gateway.pinata.cloud/ipfs
```

### 4. Set Up IPFS

Choose one option:

**Option A: Local IPFS Node**

```bash
# Install IPFS
npm install -g go-ipfs

# Initialize
ipfs init

# Start daemon
ipfs daemon
```

**Option B: Use Pinata Cloud (Recommended for production)**

1. Sign up at https://pinata.cloud
2. Use their gateway URL

### 5. Test the Implementation

```bash
cd backend

# Start your server
npm run dev

# In another terminal, test the upload endpoint:
curl -X POST http://localhost:5000/api/documents/upload \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -F "document=@path/to/file.pdf" \
  -F "description=My document"
```

## User Model Changes

The User schema now includes:

```javascript
documents: [
  {
    cid: String, // IPFS Content Identifier
    fileName: String, // Original file name
    fileType: String, // MIME type
    fileSize: Number, // Size in bytes
    hash: String, // SHA-256 hash
    uploadedAt: Date, // Upload timestamp
    description: String, // Optional description
    status: String, // 'pending', 'confirmed', 'failed'
    ipfsUrl: String, // Full gateway URL
  },
];
```

## Available API Endpoints

### Document Management

- `POST /api/documents/upload` - Upload new document
- `GET /api/documents` - Get all user documents
- `GET /api/documents/:cid` - Get document by CID
- `GET /api/documents/download/:cid` - Download document
- `DELETE /api/documents/:cid` - Delete document
- `PATCH /api/documents/:cid` - Update description
- `POST /api/documents/verify/:cid` - Verify integrity

All endpoints require authentication (JWT token in Authorization header).

## File Upload Support

**Supported Types:**

- Images: JPEG, PNG
- Documents: PDF, DOC, DOCX, XLS, XLSX, TXT
- Media: MP4, MP3, WAV
- Archives: ZIP, RAR

**Max Size:** 100MB per file

## Code Examples

### Upload Document (JavaScript/Fetch)

```javascript
const formData = new FormData();
const fileInput = document.querySelector('input[type="file"]');
formData.append("document", fileInput.files[0]);
formData.append("description", "My legal document");

const response = await fetch("/api/documents/upload", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${token}`,
  },
  body: formData,
});

const result = await response.json();
console.log("Document CID:", result.data.cid);
```

### Get All Documents (JavaScript/Fetch)

```javascript
const response = await fetch("/api/documents", {
  headers: {
    Authorization: `Bearer ${token}`,
  },
});

const result = await response.json();
console.log("Documents:", result.data.documents);
```

### Download Document (JavaScript/Fetch)

```javascript
const cid = "QmXxxx...";
const response = await fetch(`/api/documents/download/${cid}`, {
  headers: {
    Authorization: `Bearer ${token}`,
  },
});

const blob = await response.blob();
const url = window.URL.createObjectURL(blob);
const a = document.createElement("a");
a.href = url;
a.download = "document.pdf";
a.click();
```

## Important Notes

1. **File Storage:** Files are stored on IPFS, not on your server. This is by design for decentralized storage.

2. **CID Persistence:** CIDs are stored in MongoDB User model. Files are pinned on IPFS for persistence.

3. **Access Control:** Only the document owner (logged-in user) can access their documents.

4. **Activity Logging:** All document operations are logged in user's activity log.

5. **Error Handling:** All endpoints return `{ success: boolean, message: string }` format.

## Verification Steps

Run these commands to verify installation:

1. Check if IPFS service is created:

   ```bash
   ls -la backend/services/ipfsService.js
   ```

2. Check if controller is created:

   ```bash
   ls -la backend/controllers/documentUploadController.js
   ```

3. Check if routes are created:

   ```bash
   ls -la backend/routes/documentRoutes.js
   ```

4. Verify User model has documents field:

   ```bash
   grep -A 15 "documents:" backend/models/User.js
   ```

5. Start your server and test:
   ```bash
   npm run dev
   # Server should start without errors
   ```

## Database Migration (Optional)

If you have existing users, no migration is needed as `documents` is an array field that will be empty for existing users.

## Common Issues & Solutions

| Issue                    | Solution                                                   |
| ------------------------ | ---------------------------------------------------------- |
| "IPFS_API_URL not found" | Add to `.env`: `IPFS_API_URL=http://localhost:5001`        |
| "Connection refused"     | Ensure IPFS daemon is running: `ipfs daemon`               |
| "File upload hangs"      | Check IPFS node status, increase timeout in ipfsService.js |
| "Authentication fails"   | Verify JWT token is passed in Authorization header         |
| "Document not found"     | Verify CID exists and belongs to user                      |

## Support Resources

- IPFS Docs: https://docs.ipfs.io
- Pinata Docs: https://docs.pinata.cloud
- IPFS Gateway: https://gateway.pinata.cloud
- Community Help: https://discuss.ipfs.io

---

**Created:** January 22, 2026
**Status:** Ready for Integration
**Last Updated:** January 22, 2026
