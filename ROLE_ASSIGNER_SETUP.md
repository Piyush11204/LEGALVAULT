# RoleAssigner - Quick Setup Guide

## Prerequisites
- MongoDB running
- Backend server running
- Frontend development server running

## Setup Steps

### 1. Create a RoleAssigner User

#### Option A: Using MongoDB Compass or Shell
```javascript
// Connect to your database
use legalvault

// Create or update a user to be RoleAssigner
db.users.updateOne(
  { email: "roleassigner@example.com" },
  { 
    $set: { 
      role: "role_assigner",
      fullName: "John Doe",
      phone: "1234567890"
    } 
  },
  { upsert: true }
)
```

#### Option B: Register a new user, then update role
1. Register at `/register`
2. Update role in MongoDB:
```javascript
db.users.updateOne(
  { email: "your-email@example.com" },
  { $set: { role: "role_assigner" } }
)
```

### 2. Test the System

#### As User (Applicant):
1. Navigate to `/role-request`
2. Fill out the form with:
   - Personal information
   - Organization details
   - Upload required documents
   - Accept terms
3. Submit request
4. You should receive a confirmation email

#### As RoleAssigner:
1. Login with RoleAssigner credentials
2. You'll be redirected to `/role-assigner/dashboard`
3. See the statistics and recent requests
4. Click "Review Requests" or navigate to `/role-assigner/requests`
5. Click on a request to review details
6. Two options:
   - **Verify**: Add optional notes and confirm
   - **Return**: Provide reason for returning
7. After verification, check:
   - Email sent to applicant
   - Email sent to admin
   - Watermark added to request

#### As Admin:
1. Login with admin credentials
2. Navigate to `/admin/role-requests`
3. By default, see "verified" requests
4. Click on a verified request
5. View verification details:
   - Verified by (name)
   - Verification watermark
   - Verification notes
6. Approve or reject the request
7. User role is updated if approved

### 3. Verify Email Notifications

Check that emails are sent at each stage:
- ✉️ User receives confirmation on submission
- ✉️ User receives notification when verified
- ✉️ Admin receives notification of verified request
- ✉️ User receives final approval/rejection

### 4. Check Database

After verification, check the request document:
```javascript
db.rolerequest.findOne({ _id: ObjectId("your-request-id") })
```

Should contain:
```javascript
{
  status: "verified",
  verifiedBy: ObjectId("role-assigner-user-id"),
  verifiedAt: ISODate("2026-02-17T..."),
  verificationNotes: "All documents verified",
  verificationWatermark: "Verified by John Doe on 2/17/2026, 3:45:00 PM"
}
```

## Accessing the System

### URLs:
- **RoleAssigner Dashboard**: `http://localhost:5173/role-assigner/dashboard`
- **Review Requests**: `http://localhost:5173/role-assigner/requests`
- **Request Detail**: `http://localhost:5173/role-assigner/requests/{id}`
- **Admin Management**: `http://localhost:5173/admin/role-requests`
- **Submit Request**: `http://localhost:5173/role-request`

### API Endpoints:
- **Base URL**: `http://localhost:8000/api`
- **RoleAssigner**: `/api/role-assigner/*`
- **Admin**: `/api/role-requests/*`

## Common Issues & Solutions

### Issue: Can't access RoleAssigner dashboard
**Solution**: 
- Verify user has `role: "role_assigner"` in MongoDB
- Clear localStorage and login again
- Check browser console for errors

### Issue: Verification not working
**Solution**:
- Check backend console for errors
- Verify MongoDB connection
- Check request ID is valid
- Ensure all required fields are present

### Issue: No emails being sent
**Solution**:
- Check SMTP configuration in backend `.env`
- Verify email service credentials
- Check backend logs for email errors

### Issue: Admin not seeing verified requests
**Solution**:
- Clear browser cache
- Check if default filter is working
- Verify backend is returning verified requests

## Testing Checklist

- [ ] RoleAssigner can login
- [ ] RoleAssigner dashboard loads with stats
- [ ] RoleAssigner can see pending requests
- [ ] RoleAssigner can view request details
- [ ] RoleAssigner can verify a request
- [ ] Verification watermark is added
- [ ] RoleAssigner can return a request
- [ ] Admin can see verified requests
- [ ] Admin can view verification details
- [ ] Admin can approve verified requests
- [ ] User role is updated on approval
- [ ] All emails are sent correctly

## Sample Test Data

### Test User for Role Request:
```javascript
{
  email: "testuser@example.com",
  fullName: "Test User",
  phone: "9876543210",
  requestedRole: "police",
  organizationName: "Test Police Department",
  designation: "Inspector",
  purpose: "Need access for case management"
}
```

### Test RoleAssigner:
```javascript
{
  email: "roleassigner@example.com",
  fullName: "Jane Smith",
  role: "role_assigner",
  phone: "1234567890"
}
```

### Test Admin:
```javascript
{
  email: "admin@example.com",
  fullName: "Admin User",
  role: "admin",
  phone: "5555555555"
}
```

## Quick Commands

### Start Backend:
```bash
cd backend
npm start
```

### Start Frontend:
```bash
cd frontend
npm run dev
```

### Check Logs:
```bash
# Backend logs
tail -f backend/logs/app.log

# MongoDB logs
mongod --logpath /path/to/log
```

### Create Test Users via API:
```bash
# Register as RoleAssigner (then update role in DB)
curl -X POST http://localhost:8000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "roleassigner@example.com",
    "password": "password123",
    "fullName": "Jane Smith",
    "phone": "1234567890"
  }'
```

## Support

For issues or questions:
1. Check the main implementation guide: `ROLE_ASSIGNER_IMPLEMENTATION.md`
2. Review backend logs
3. Check browser console
4. Verify MongoDB data

---

**Ready to go! 🚀**

Your RoleAssigner system is now set up and ready for use. Follow the testing steps above to ensure everything is working correctly.
