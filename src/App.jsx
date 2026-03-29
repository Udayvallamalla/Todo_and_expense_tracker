import './App.css'
import { Navigate, Route, Routes } from 'react-router-dom'
import Login from './login/Login'
import Signup from './signup/Signup'
import ForgotPassword from './forgot-password/ForgotPassword'
import Dashboard from './dashboard/Dashboard'

function App() {
  return (
    <div className="app-shell">
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route
          path="/dashboard"
          element={
            localStorage.getItem('isAuthenticated') === 'true' ? (
              <Dashboard />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />
      </Routes>
    </div>
  )
}

export default App
