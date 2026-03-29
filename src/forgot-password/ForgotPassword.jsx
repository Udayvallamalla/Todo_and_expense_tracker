import { useState } from 'react'
import { Eye, EyeOff, KeyRound, LockKeyhole, MailCheck } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import './ForgotPassword.css'

function ForgotPassword() {
  const navigate = useNavigate()
  const apiBaseUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000'
  const [step, setStep] = useState(1)
  const [email, setEmail] = useState('')
  const [otp, setOtp] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [resetToken, setResetToken] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  async function handleSendOtp(event) {
    event.preventDefault()
    const normalizedEmail = email.trim().toLowerCase()

    if (!normalizedEmail) {
      setError('Please enter your email address.')
      setMessage('')
      return
    }

    setLoading(true)
    setError('')
    setMessage('')

    try {
      const response = await fetch(`${apiBaseUrl}/api/send-reset-otp`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email: normalizedEmail }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || data.message || 'Failed to send OTP')
      }

      setMessage('OTP sent to your email address.')
      setEmail(normalizedEmail)
      setStep(2)
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setLoading(false)
    }
  }

  async function handleVerifyOtp(event) {
    event.preventDefault()
    const normalizedEmail = email.trim().toLowerCase()

    if (!normalizedEmail || !otp.trim()) {
      setError('Please enter both email and OTP.')
      setMessage('')
      return
    }

    setLoading(true)
    setError('')
    setMessage('')

    try {
      const response = await fetch(`${apiBaseUrl}/api/verify-reset-otp`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email: normalizedEmail, otp: otp.trim() }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || data.message || 'Failed to verify OTP')
      }

      setResetToken(data.token)
      setMessage('OTP verified. Set your new password.')
      setStep(3)
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setLoading(false)
    }
  }

  async function handleResetPassword(event) {
    event.preventDefault()
    setError('')
    setMessage('')

    if (!newPassword.trim() || !confirmPassword.trim()) {
      setError('Please enter and confirm your new password.')
      return
    }

    if (newPassword.trim().length < 6) {
      setError('Password must be at least 6 characters long.')
      return
    }

    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    setLoading(true)

    try {
      const response = await fetch(`${apiBaseUrl}/api/reset-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          newPassword,
          token: resetToken,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || data.message || 'Failed to reset password')
      }

      setMessage('Password reset successful. Redirecting to login...')
      setTimeout(() => {
        navigate('/login')
      }, 1200)
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="forgot-page">
      <div className="auth-shell auth-shell-single">
        <section className="forgot-card auth-card-panel">
          <div className="step-badges">
            <span className={step >= 1 ? 'active' : ''}>1. Email</span>
            <span className={step >= 2 ? 'active' : ''}>2. OTP</span>
            <span className={step >= 3 ? 'active' : ''}>3. Reset</span>
          </div>
          <p className="forgot-tag">Password Help</p>
          <h2>Forgot Password</h2>
          <p className="forgot-subtitle">
            Recover your account with OTP verification and set a strong new password.
          </p>

          {step === 1 ? (
            <form className="forgot-form" onSubmit={handleSendOtp}>
              <label htmlFor="resetEmail">Email</label>
              <div className="auth-input-wrap">
                <MailCheck size={18} />
                <input
                  id="resetEmail"
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                />
              </div>

              <button type="submit" disabled={loading}>
                {loading ? 'Sending...' : 'Send OTP'}
              </button>
            </form>
          ) : null}

          {step === 2 ? (
            <form className="forgot-form" onSubmit={handleVerifyOtp}>
              <label htmlFor="otpCode">OTP</label>
              <div className="auth-input-wrap">
                <KeyRound size={18} />
                <input
                  id="otpCode"
                  type="text"
                  placeholder="Enter 6-digit OTP"
                  value={otp}
                  onChange={(event) => setOtp(event.target.value)}
                />
              </div>

              <button type="submit" disabled={loading}>
                {loading ? 'Verifying...' : 'Verify OTP'}
              </button>
            </form>
          ) : null}

          {step === 3 ? (
            <form className="forgot-form" onSubmit={handleResetPassword}>
              <label htmlFor="newPassword">New Password</label>
              <div className="auth-input-wrap">
                <LockKeyhole size={18} />
                <input
                  id="newPassword"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Enter new password"
                  value={newPassword}
                  onChange={(event) => setNewPassword(event.target.value)}
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword((currentValue) => !currentValue)}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>

              <label htmlFor="confirmNewPassword">Confirm Password</label>
              <div className="auth-input-wrap">
                <LockKeyhole size={18} />
                <input
                  id="confirmNewPassword"
                  type={showConfirmPassword ? 'text' : 'password'}
                  placeholder="Confirm new password"
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowConfirmPassword((currentValue) => !currentValue)}
                >
                  {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>

              <button type="submit" disabled={loading}>
                {loading ? 'Updating...' : 'Reset Password'}
              </button>
            </form>
          ) : null}

          {message ? <p className="forgot-message">{message}</p> : null}
          {error ? <p className="forgot-error">{error}</p> : null}

          <p className="forgot-footer">
            Remembered your password?{' '}
            <Link className="forgot-link-button" to="/login">
              Back to login
            </Link>
          </p>
        </section>
      </div>
    </div>
  )
}

export default ForgotPassword
