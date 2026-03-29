import { useState } from 'react'
import { Eye, EyeOff, LockKeyhole, Mail, ShieldCheck } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import './Login.css'

function Login() {
  const navigate = useNavigate()
  const apiBaseUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000'
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    const normalizedEmail = email.trim().toLowerCase()

    if (!normalizedEmail || !password.trim()) {
      setError('Please enter both email and password.')
      return
    }

    setLoading(true)
    setError('')

    try {
      const response = await fetch(`${apiBaseUrl}/api/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email: normalizedEmail, password }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Failed to login')
      }

      localStorage.setItem('isAuthenticated', 'true')
      localStorage.setItem('userEmail', data.user.email)
      localStorage.setItem('userFullName', data.user.fullName)
      navigate('/dashboard')
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setLoading(false)
    }
  }

  const emailError = email && !email.includes('@') ? 'Enter a valid email address.' : ''
  const passwordError = password && password.length < 6 ? 'Password must be at least 6 characters.' : ''

  return (
    <div className="login-page">
      <div className="auth-shell">
        <section className="auth-hero auth-hero-login">
          <p className="auth-eyebrow">Smart Energy & Expense Tracker</p>
          <h1>Control spending, energy use, and daily priorities from one dashboard.</h1>
          <p className="auth-copy">
            Track expenses, monitor electricity consumption, and stay ahead with smart insights.
          </p>

          <div className="auth-feature-list">
            <article className="auth-feature-card">
              <ShieldCheck size={18} />
              <span>Secure login and session restore</span>
            </article>
            <article className="auth-feature-card">
              <LockKeyhole size={18} />
              <span>Protected password reset with OTP</span>
            </article>
            <article className="auth-feature-card">
              <Mail size={18} />
              <span>One place for finance, tasks, and energy</span>
            </article>
          </div>
        </section>

        <section className="login-card auth-card-panel">
          <p className="login-tag">Welcome Back</p>
          <h2>Login</h2>
          <p className="login-subtitle">Enter your account details to continue.</p>

          <form className="login-form" onSubmit={handleSubmit}>
            <label htmlFor="email">Email</label>
            <div className="auth-input-wrap">
              <Mail size={18} />
              <input
                id="email"
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
              />
            </div>
            {emailError ? <p className="login-error">{emailError}</p> : null}

            <div className="auth-label-row">
              <label htmlFor="password">Password</label>
              <Link className="login-forgot-link" to="/forgot-password">
                Forgot password?
              </Link>
            </div>
            <div className="auth-input-wrap">
              <LockKeyhole size={18} />
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                placeholder="Enter your password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword((currentValue) => !currentValue)}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            {passwordError ? <p className="login-error">{passwordError}</p> : null}

            {error ? <p className="login-error">{error}</p> : null}

            <button type="submit" disabled={loading}>
              {loading ? 'Signing In...' : 'Sign In'}
            </button>
          </form>

          <p className="login-footer">
            Don&apos;t have an account?{' '}
            <Link className="login-link-button" to="/signup">
              Sign up
            </Link>
          </p>
        </section>
      </div>
    </div>
  )
}

export default Login
