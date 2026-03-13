import React from "react"
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom"
import { AuthProvider, useAuth } from "./context/AuthContext"

import Login from "./components/Login"
import ProtectedRoute from "./components/ProtectedRoute"
import AdminDashboard from "./pages/AdminDashboard"
import TeacherDashboard from "./pages/TeacherDashboard"
import StudentDashboard from "./pages/StudentDashboard"

function AppContent() {
  const { isAuthenticated, user, loading } = useAuth()

  if (loading) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '100vh',
        fontSize: '18px',
        color: '#666'
      }}>
        Loading...
      </div>
    )
  }

  return (
    <BrowserRouter>
      <Routes>
        {/* Login route */}
        {!isAuthenticated ? (
          <>
            <Route path="/login" element={<Login onLoginSuccess={() => window.location.href = '/dashboard'} />} />
            <Route path="*" element={<Navigate to="/login" replace />} />
          </>
        ) : (
          <>
            {/* Protected routes based on role */}
            {user?.role === 'admin' && (
              <Route path="/dashboard" element={<AdminDashboard />} />
            )}
            {user?.role === 'teacher' && (
              <Route path="/dashboard" element={<TeacherDashboard />} />
            )}
            {user?.role === 'student' && (
              <Route path="/dashboard" element={<StudentDashboard />} />
            )}

            {/* Redirect unknown paths */}
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </>
        )}
      </Routes>
    </BrowserRouter>
  )
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  )
}

export default App