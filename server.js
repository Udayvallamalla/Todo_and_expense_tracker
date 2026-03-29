import express from 'express';
import nodemailer from 'nodemailer';
import dotenv from 'dotenv';
import cors from 'cors';
import mysql from 'mysql2/promise';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';

dotenv.config();

const app = express();
const resetTokenStore = new Map();
let mailTransportStatus = 'unknown';

// Middleware
app.use(cors());
app.use(express.json());

const pool = mysql.createPool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

function isTrue(value) {
  return String(value).toLowerCase() === 'true';
}

const smtpHost = process.env.SMTP_HOST || 'smtp.gmail.com';
const smtpPort = Number(process.env.SMTP_PORT || 465);
const smtpSecure = process.env.SMTP_SECURE
  ? isTrue(process.env.SMTP_SECURE)
  : smtpPort === 465;

const transporter = nodemailer.createTransport({
  host: smtpHost,
  port: smtpPort,
  secure: smtpSecure,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASSWORD,
  },
  tls: {
    minVersion: 'TLSv1.2',
  },
  connectionTimeout: 10000,
  greetingTimeout: 10000,
  socketTimeout: 15000,
});

async function verifyMailTransport() {
  try {
    await transporter.verify();
    mailTransportStatus = 'ready';
    console.log(`Mail transport ready via ${smtpHost}:${smtpPort}`);
  } catch (error) {
    mailTransportStatus = 'failed';
    console.error('Mail transport verification failed:', error.message);
  }
}

// Generate OTP
function generateOTP() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

function generateResetToken() {
  return crypto.randomBytes(24).toString('hex');
}

function normalizeEmail(email) {
  return String(email || '').trim().toLowerCase();
}

async function getUserByEmail(email) {
  const normalizedEmail = normalizeEmail(email);

  const [rows] = await pool.query(
    `SELECT id, full_name, email, password_hash
     FROM users
     WHERE email = ? AND is_active = 1
     LIMIT 1`,
    [normalizedEmail]
  );

  return rows[0] || null;
}

async function sendOtpEmail(email, otp) {
  const mailOptions = {
    from: process.env.EMAIL_FROM || process.env.EMAIL_USER,
    to: email,
    subject: 'Your Smart Tracker Reset Code',
    html: `
      <div style="margin:0;padding:32px 16px;background:linear-gradient(135deg,#eff6ff 0%,#fff7ed 100%);font-family:Segoe UI,Arial,sans-serif;color:#0f172a;">
        <div style="max-width:640px;margin:0 auto;background:#ffffff;border-radius:28px;overflow:hidden;box-shadow:0 24px 50px rgba(15,23,42,0.12);">
          <div style="padding:28px 32px;background:linear-gradient(135deg,#1d4ed8 0%,#f59e0b 100%);color:#ffffff;">
            <p style="margin:0 0 10px;font-size:12px;letter-spacing:0.18em;font-weight:700;text-transform:uppercase;opacity:0.92;">Smart Energy & Expense Tracker</p>
            <h1 style="margin:0;font-size:32px;line-height:1.1;">Password Reset OTP</h1>
            <p style="margin:12px 0 0;font-size:15px;line-height:1.6;max-width:460px;opacity:0.92;">
              Use the verification code below to reset your password and regain access securely.
            </p>
          </div>

          <div style="padding:32px;">
            <p style="margin:0 0 18px;font-size:16px;color:#334155;">
              We received a password reset request for your account. Enter this OTP in the app:
            </p>

            <div style="margin:0 0 24px;padding:24px;border-radius:22px;background:linear-gradient(135deg,#eff6ff 0%,#fff7ed 100%);border:1px solid #dbeafe;text-align:center;">
              <div style="margin:0 auto 12px;width:54px;height:54px;border-radius:50%;background:#ffffff;display:flex;align-items:center;justify-content:center;font-size:24px;">🔐</div>
              <div style="font-size:42px;font-weight:800;letter-spacing:0.32em;color:#0f172a;padding-left:0.32em;">
                ${otp}
              </div>
            </div>

            <div style="display:grid;gap:12px;margin-bottom:24px;">
              <div style="padding:14px 16px;border-radius:16px;background:#f8fafc;border:1px solid #e2e8f0;color:#334155;font-size:14px;">
                This OTP is valid for <strong>10 minutes</strong>.
              </div>
              <div style="padding:14px 16px;border-radius:16px;background:#fff7ed;border:1px solid #fed7aa;color:#9a3412;font-size:14px;">
                If you did not request this, you can safely ignore this email.
              </div>
            </div>

            <p style="margin:0;font-size:13px;line-height:1.7;color:#64748b;">
              For security, never share this code with anyone. The Smart Tracker team will never ask for your OTP.
            </p>
          </div>
        </div>
      </div>
    `,
  };

  return transporter.sendMail(mailOptions);
}

async function sendPasswordChangedEmail(email) {
  const mailOptions = {
    from: process.env.EMAIL_FROM || process.env.EMAIL_USER,
    to: email,
    subject: 'Your Password Was Changed Successfully',
    html: `
      <div style="margin:0;padding:32px 16px;background:linear-gradient(135deg,#ecfeff 0%,#f0fdf4 100%);font-family:Segoe UI,Arial,sans-serif;color:#0f172a;">
        <div style="max-width:640px;margin:0 auto;background:#ffffff;border-radius:28px;overflow:hidden;box-shadow:0 24px 50px rgba(15,23,42,0.12);">
          <div style="padding:28px 32px;background:linear-gradient(135deg,#059669 0%,#0ea5e9 100%);color:#ffffff;">
            <p style="margin:0 0 10px;font-size:12px;letter-spacing:0.18em;font-weight:700;text-transform:uppercase;opacity:0.92;">Smart Energy & Expense Tracker</p>
            <h1 style="margin:0;font-size:30px;line-height:1.1;">Password Updated</h1>
            <p style="margin:12px 0 0;font-size:15px;line-height:1.6;max-width:460px;opacity:0.92;">
              Your account password has been changed successfully.
            </p>
          </div>

          <div style="padding:32px;">
            <div style="margin:0 0 24px;padding:24px;border-radius:22px;background:linear-gradient(135deg,#ecfeff 0%,#f0fdf4 100%);border:1px solid #bae6fd;text-align:center;">
              <div style="margin:0 auto 12px;width:54px;height:54px;border-radius:50%;background:#ffffff;display:flex;align-items:center;justify-content:center;font-size:24px;">✅</div>
              <h2 style="margin:0 0 10px;font-size:26px;color:#0f172a;">Password changed successfully</h2>
              <p style="margin:0;font-size:15px;color:#475569;line-height:1.7;">
                You can now log in with your new password.
              </p>
            </div>

            <div style="display:grid;gap:12px;margin-bottom:24px;">
              <div style="padding:14px 16px;border-radius:16px;background:#f8fafc;border:1px solid #e2e8f0;color:#334155;font-size:14px;">
                If this was you, no further action is needed.
              </div>
              <div style="padding:14px 16px;border-radius:16px;background:#fff7ed;border:1px solid #fed7aa;color:#9a3412;font-size:14px;">
                If you did not change your password, reset it immediately and review your account activity.
              </div>
            </div>

            <p style="margin:0;font-size:13px;line-height:1.7;color:#64748b;">
              This message was sent automatically for your account security.
            </p>
          </div>
        </div>
      </div>
    `,
  };

  return transporter.sendMail(mailOptions);
}

app.post('/api/signup', async (req, res) => {
  try {
    const { fullName, email, password } = req.body;
    const trimmedFullName = String(fullName || '').trim();
    const normalizedEmail = normalizeEmail(email);

    if (!trimmedFullName || !normalizedEmail || !password) {
      return res.status(400).json({ message: 'Full name, email, and password are required' });
    }

    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters long' });
    }

    const existingUser = await getUserByEmail(normalizedEmail);

    if (existingUser) {
      return res.status(409).json({ message: 'An account already exists for this email' });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    await pool.query(
      `INSERT INTO users (full_name, email, password_hash)
       VALUES (?, ?, ?)`,
      [trimmedFullName, normalizedEmail, passwordHash]
    );

    res.status(201).json({ message: 'Account created successfully' });
  } catch (error) {
    console.error('Error creating account:', error);
    res.status(500).json({ message: 'Failed to create account', error: error.message });
  }
});

app.post('/api/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const normalizedEmail = normalizeEmail(email);

    if (!normalizedEmail || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const user = await getUserByEmail(normalizedEmail);

    if (!user) {
      return res.status(404).json({ message: 'No account found for this email' });
    }

    const isPasswordValid = await bcrypt.compare(password, user.password_hash);

    if (!isPasswordValid) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    res.status(200).json({
      message: 'Login successful',
      user: {
        id: user.id,
        fullName: user.full_name,
        email: user.email,
      },
    });
  } catch (error) {
    console.error('Error logging in:', error);
    res.status(500).json({ message: 'Failed to login', error: error.message });
  }
});

// Send Reset Password OTP
app.post('/api/send-reset-otp', async (req, res) => {
  try {
    const { email } = req.body;
    const normalizedEmail = normalizeEmail(email);

    if (!normalizedEmail) {
      return res.status(400).json({ message: 'Email is required' });
    }

    const user = await getUserByEmail(normalizedEmail);

    if (!user) {
      return res.status(404).json({ message: 'No account found for this email' });
    }

    const otp = generateOTP();
    const expiryDate = new Date(Date.now() + 10 * 60 * 1000);
    await sendOtpEmail(normalizedEmail, otp);

    await pool.query(
      `UPDATE password_reset_otps
       SET is_used = 1
       WHERE user_id = ? AND is_used = 0`,
      [user.id]
    );

    await pool.query(
      `INSERT INTO password_reset_otps (user_id, otp_code, expires_at, is_used)
       VALUES (?, ?, ?, 0)`,
      [user.id, otp, expiryDate]
    );

    res.status(200).json({
      message: 'OTP sent successfully',
      expiryTime: 10 * 60,
    });
  } catch (error) {
    console.error('Error sending OTP:', error);
    const isMailAuthError =
      typeof error.message === 'string' &&
      error.message.includes('Username and Password not accepted');
    const isMailTimeout =
      error.code === 'ETIMEDOUT' ||
      error.command === 'CONN' ||
      error.message?.toLowerCase().includes('timed out');

    res.status(500).json({
      message: isMailAuthError
        ? 'Email login failed. Update EMAIL_USER or EMAIL_PASSWORD in .env and restart the server.'
        : isMailTimeout
          ? 'Email server timed out while sending OTP. Check SMTP settings or network access and restart the server.'
        : 'Failed to send OTP',
      error: error.message,
    });
  }
});

// Verify Reset Password OTP
app.post('/api/verify-reset-otp', async (req, res) => {
  try {
    const { email, otp } = req.body;
    const normalizedEmail = normalizeEmail(email);
    const normalizedOtp = String(otp || '').trim();

    if (!normalizedEmail || !normalizedOtp) {
      return res.status(400).json({ message: 'Email and OTP are required' });
    }

    const user = await getUserByEmail(normalizedEmail);

    if (!user) {
      return res.status(404).json({ message: 'No account found for this email' });
    }

    const [rows] = await pool.query(
      `SELECT id, otp_code, expires_at, is_used
       FROM password_reset_otps
       WHERE user_id = ?
       ORDER BY created_at DESC
       LIMIT 1`,
      [user.id]
    );

    const storedData = rows[0];

    if (!storedData || storedData.is_used) {
      return res.status(400).json({ message: 'OTP not found or expired' });
    }

    if (new Date(storedData.expires_at).getTime() < Date.now()) {
      await pool.query(
        'UPDATE password_reset_otps SET is_used = 1 WHERE id = ?',
        [storedData.id]
      );
      return res.status(400).json({ message: 'OTP expired' });
    }

    if (storedData.otp_code !== normalizedOtp) {
      return res.status(400).json({ message: 'Invalid OTP' });
    }

    await pool.query(
      'UPDATE password_reset_otps SET is_used = 1 WHERE id = ?',
      [storedData.id]
    );

    const token = generateResetToken();
    resetTokenStore.set(token, {
      email: normalizedEmail,
      expiresAt: Date.now() + 10 * 60 * 1000,
    });

    res.status(200).json({
      message: 'OTP verified successfully',
      token,
    });
  } catch (error) {
    console.error('Error verifying OTP:', error);
    res.status(500).json({ message: 'Failed to verify OTP', error: error.message });
  }
});

app.post('/api/reset-password', async (req, res) => {
  try {
    const { email, newPassword, token } = req.body;
    const normalizedEmail = normalizeEmail(email);

    if (!normalizedEmail || !newPassword || !token) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    if (String(newPassword).trim().length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters long' });
    }

    const storedToken = resetTokenStore.get(token);

    if (!storedToken || storedToken.email !== normalizedEmail) {
      return res.status(400).json({ message: 'Invalid reset token' });
    }

    if (storedToken.expiresAt < Date.now()) {
      resetTokenStore.delete(token);
      return res.status(400).json({ message: 'Reset token expired' });
    }

    const user = await getUserByEmail(normalizedEmail);

    if (!user) {
      return res.status(404).json({ message: 'No account found for this email' });
    }

    const passwordHash = await bcrypt.hash(newPassword, 10);

    await pool.query(
      `UPDATE users
       SET password_hash = ?
       WHERE id = ?`,
      [passwordHash, user.id]
    );

    resetTokenStore.delete(token);

    try {
      await sendPasswordChangedEmail(normalizedEmail);
    } catch (mailError) {
      console.error('Password changed, but confirmation email failed:', mailError.message);
    }

    res.status(200).json({ message: 'Password reset successfully' });
  } catch (error) {
    console.error('Error resetting password:', error);
    res.status(500).json({ message: 'Failed to reset password', error: error.message });
  }
});

// Health check
app.get('/api/health', async (req, res) => {
  try {
    await pool.query('SELECT 1');
    res.status(200).json({
      message: 'Server is running',
      database: 'connected',
      mail: mailTransportStatus,
    });
  } catch {
    res.status(500).json({ message: 'Server is running but database is unavailable' });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
  verifyMailTransport();
});
