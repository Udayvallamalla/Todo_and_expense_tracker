import { useState } from 'react'
import { Eye, EyeOff, Gauge, Mail, UserRound } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import './Signup.css'

function getPasswordStrength(password) {
  let score = 0

  if (password.length >= 8) score += 1
  if (/[A-Z]/.test(password)) score += 1
  if (/[0-9]/.test(password)) score += 1
  if (/[^A-Za-z0-9]/.test(password)) score += 1

  if (score <= 1) return { label: 'Weak', className: 'weak' }
  if (score <= 3) return { label: 'Medium', className: 'medium' }
  return { label: 'Strong', className: 'strong' }
}

function Signup() {
  const navigate = useNavigate()
  const apiBaseUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000'
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
  })
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  function handleChange(event) {
    const { id, value } = event.target

    setFormData((currentData) => ({
      ...currentData,
      [id === 'signupEmail' ? 'email' : id === 'signupPassword' ? 'password' : id]: value,
    }))
  }

  async function handleSubmit(event) {
    event.preventDefault()

    const { fullName, email, password, confirmPassword } = formData
    const normalizedEmail = email.trim().toLowerCase()

    if (!fullName.trim() || !normalizedEmail || !password.trim() || !confirmPassword.trim()) {
      setError('Please fill in all fields.')
      setMessage('')
      return
    }

    if (password.trim().length < 6) {
      setError('Password must be at least 6 characters long.')
      setMessage('')
      return
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.')
      setMessage('')
      return
    }

    setLoading(true)
    setError('')
    setMessage('')

    try {
      const response = await fetch(`${apiBaseUrl}/api/signup`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          fullName: fullName.trim(),
          email: normalizedEmail,
          password,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Failed to create account')
      }

      setMessage('Account created successfully. Redirecting to login...')
      setFormData({
        fullName: '',
        email: '',
        password: '',
        confirmPassword: '',
      })
      setTimeout(() => navigate('/login'), 1000)
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setLoading(false)
    }
  }

  const passwordStrength = getPasswordStrength(formData.password)

  return (
    <div className="signup-page">
      <div className="auth-shell">
        <section className="auth-hero auth-hero-signup">
          <p className="auth-eyebrow">Create Your Workspace</p>
          <h1>Start tracking costs, consumption, and priorities with smarter signals.</h1>
          <p className="auth-copy">
            Build a daily operating view of your spending, electricity usage, and tasks.
          </p>

          <div className="auth-feature-list">
            <article className="auth-feature-card">
              <Gauge size={18} />
              <span>Budget alerts and expense visibility</span>
            </article>
            <article className="auth-feature-card">
              <Mail size={18} />
              <span>Reset access safely with OTP verification</span>
            </article>
            <article className="auth-feature-card">
              <UserRound size={18} />
              <span>Personalized dashboard with insights</span>
            </article>
          </div>
        </section>

        <section className="signup-card auth-card-panel">
          <p className="signup-tag">Create Account</p>
          <h2>Sign Up</h2>
          <p className="signup-subtitle">Fill in your details to get started.</p>

          <form className="signup-form" onSubmit={handleSubmit}>
            <label htmlFor="fullName">Full Name</label>
            <div className="auth-input-wrap">
              <UserRound size={18} />
              <input
                id="fullName"
                type="text"
                placeholder="Enter your full name"
                value={formData.fullName}
                onChange={handleChange}
              />
            </div>

            <label htmlFor="signupEmail">Email</label>
            <div className="auth-input-wrap">
              <Mail size={18} />
              <input
                id="signupEmail"
                type="email"
                placeholder="Enter your email"
                value={formData.email}
                onChange={handleChange}
              />
            </div>

            <label htmlFor="signupPassword">Password</label>
            <div className="auth-input-wrap">
              <Gauge size={18} />
              <input
                id="signupPassword"
                type={showPassword ? 'text' : 'password'}
                placeholder="Create a password"
                value={formData.password}
                onChange={handleChange}
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword((currentValue) => !currentValue)}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            {formData.password ? (
              <div className="password-strength">
                <div className={`password-strength-bar ${passwordStrength.className}`} />
                <span>Password strength: {passwordStrength.label}</span>
              </div>
            ) : null}

            <label htmlFor="confirmPassword">Confirm Password</label>
            <div className="auth-input-wrap">
              <Gauge size={18} />
              <input
                id="confirmPassword"
                type={showConfirmPassword ? 'text' : 'password'}
                placeholder="Confirm your password"
                value={formData.confirmPassword}
                onChange={handleChange}
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowConfirmPassword((currentValue) => !currentValue)}
              >
                {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>

            {error ? <p className="signup-error">{error}</p> : null}
            {message ? <p className="signup-success">{message}</p> : null}

            <button type="submit" disabled={loading}>
              {loading ? 'Creating...' : 'Create Account'}
            </button>
          </form>

          <p className="signup-footer">
            Already have an account?{' '}
            <Link className="signup-link-button" to="/login">
              Login
            </Link>
          </p>
        </section>
      </div>
    </div>
  )
}

export default Signup
