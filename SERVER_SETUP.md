# Password Reset OTP Server

A Node.js/Express backend server for handling password reset OTP generation and verification.

## Setup Instructions

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment Variables
Edit the `.env` file with your Gmail credentials:

```env
PORT=5000
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your-app-password
EMAIL_FROM=your-email@gmail.com
SMTP_HOST=smtp.gmail.com
SMTP_PORT=465
SMTP_SECURE=true
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your-mysql-password
DB_NAME=my_practice_app
```

**How to get Gmail App Password:**
1. Enable 2-Factor Authentication on your Gmail account
2. Go to [Google Account Security](https://myaccount.google.com/security)
3. Find "App passwords" in the left sidebar
4. Select "Mail" and "Windows Computer" (or your device)
5. Google will generate a 16-character password - use this in `.env`

### 3. Run the Server

**Development mode (with auto-reload):**
```bash
npm run server-dev
```

**Production mode:**
```bash
npm run server
```

The server will run on `http://localhost:5000`

## API Endpoints

### 1. Send Reset Password OTP
**POST** `/api/send-reset-otp`

Request body:
```json
{
  "email": "user@example.com"
}
```

Response:
```json
{
  "message": "OTP sent successfully",
  "expiryTime": 600
}
```

### 2. Verify Reset Password OTP
**POST** `/api/verify-reset-otp`

Request body:
```json
{
  "email": "user@example.com",
  "otp": "123456"
}
```

Response:
```json
{
  "message": "OTP verified successfully",
  "token": "reset_user@example.com_1234567890"
}
```

### 3. Reset Password
**POST** `/api/reset-password`

Request body:
```json
{
  "email": "user@example.com",
  "newPassword": "newPassword123",
  "token": "reset_user@example.com_1234567890"
}
```

Response:
```json
{
  "message": "Password reset successfully"
}
```

### 4. Health Check
**GET** `/api/health`

Response:
```json
{
  "message": "Server is running",
  "database": "connected",
  "mail": "ready"
}
```

## Integration with Frontend

Update your ForgotPassword component to call these endpoints:

```javascript
// Send OTP
const response = await fetch('http://localhost:5000/api/send-reset-otp', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ email })
});

// Verify OTP
const response = await fetch('http://localhost:5000/api/verify-reset-otp', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ email, otp })
});

// Reset Password
const response = await fetch('http://localhost:5000/api/reset-password', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ email, newPassword, token })
});
```

## Notes

- OTP expires after 10 minutes
- OTPs are stored in MySQL in `password_reset_otps`
- `npm run server-dev` uses Node's built-in watch mode
- Use a Gmail App Password, not your normal Gmail password
- Restart the backend after every `.env` change
