import React, { useState } from "react"
import { useNavigate } from "react-router-dom"
import axios from "axios"
import { useAuth } from "../context/AuthContext"
import AIChat from "../components/AIChat"
import AddStudent from "../components/AddStudent"
import AddMaterial from "../components/AddMaterial"
import SendNotification from "../components/SendNotification"
import AddMarks from "../components/AddMarks"
import "./Dashboard.css"

function AdminDashboard() {
  const navigate = useNavigate()
  const { user, token, logout } = useAuth()
  const [showAddStudent, setShowAddStudent] = useState(false)
  const [showAddTeacher, setShowAddTeacher] = useState(false)
  const [showAddMaterial, setShowAddMaterial] = useState(false)
  const [showSendNotification, setShowSendNotification] = useState(false)
  const [showAddMarks, setShowAddMarks] = useState(false)
  const [teacherForm, setTeacherForm] = useState({
    firstName: '',
    lastName: '',
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    assignedDepartments: []
  })
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(false)

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const handleTeacherChange = (e) => {
    const { name, value } = e.target
    setTeacherForm(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const handleAddTeacher = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')

    if (!teacherForm.firstName || !teacherForm.username || !teacherForm.email || !teacherForm.password) {
      setError('Please fill all required fields')
      return
    }

    if (teacherForm.password !== teacherForm.confirmPassword) {
      setError('Passwords do not match')
      return
    }

    if (teacherForm.password.length < 6) {
      setError('Password must be at least 6 characters')
      return
    }

    setLoading(true)

    try {
      const response = await axios.post(
        'http://localhost:5000/auth/register-teacher',
        {
          firstName: teacherForm.firstName,
          lastName: teacherForm.lastName,
          username: teacherForm.username,
          email: teacherForm.email,
          password: teacherForm.password,
          assignedDepartments: teacherForm.assignedDepartments || []
        },
        {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        }
      )

      setSuccess(response.data.message)
      setTeacherForm({
        firstName: '',
        lastName: '',
        username: '',
        email: '',
        password: '',
        confirmPassword: '',
        assignedDepartments: []
      })

      setTimeout(() => setShowAddTeacher(false), 1500)
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to create teacher')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <div>
          <h1>👨‍💼 Admin Dashboard</h1>
          <p>Welcome, {user?.firstName || user?.username}! Manage the entire system.</p>
        </div>
        <button className="logout-button" onClick={handleLogout}>🔴 Logout</button>
      </div>

      <div className="dashboard-content">
        <div className="sidebar">
          <div className="action-card">
            <h3>👥 User Management</h3>
            <button className="action-button" onClick={() => setShowAddTeacher(true)}>
              ➕ Create Teacher
            </button>
            <button className="action-button" onClick={() => setShowAddStudent(true)}>
              ➕ Create Student
            </button>
            <button className="action-button">
              📋 View All Users
            </button>
            <button className="action-button" onClick={() => setShowAddMaterial(true)}>
              📂 Add Material
            </button>
            <button className="action-button" onClick={() => setShowSendNotification(true)}>
              📣 Send Notification
            </button>
            <button className="action-button" onClick={() => setShowAddMarks(true)}>
              📊 Manage Student Marks
            </button>
          </div>

          <div className="action-card">
            <h3>📊 System Info</h3>
            <div className="info-item">
              <strong>Your Role:</strong> {user?.role?.toUpperCase()}
            </div>
          </div>
        </div>

        <div className="main-content">
          <AIChat />
        </div>
      </div>

      {showAddTeacher && (
        <div className="modal-overlay" onClick={() => setShowAddTeacher(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h2>Create New Teacher</h2>

            <form onSubmit={handleAddTeacher} className="student-form">
              <div className="form-row">
                <div className="form-group">
                  <label>First Name *</label>
                  <input
                    type="text"
                    name="firstName"
                    value={teacherForm.firstName}
                    onChange={handleTeacherChange}
                    placeholder="First name"
                    disabled={loading}
                  />
                </div>
                <div className="form-group">
                  <label>Last Name</label>
                  <input
                    type="text"
                    name="lastName"
                    value={teacherForm.lastName}
                    onChange={handleTeacherChange}
                    placeholder="Last name"
                    disabled={loading}
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Username *</label>
                <input
                  type="text"
                  name="username"
                  value={teacherForm.username}
                  onChange={handleTeacherChange}
                  placeholder="Unique username"
                  disabled={loading}
                />
              </div>

              <div className="form-group">
                <label>Email *</label>
                <input
                  type="email"
                  name="email"
                  value={teacherForm.email}
                  onChange={handleTeacherChange}
                  placeholder="Email address"
                  disabled={loading}
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Password *</label>
                  <input
                    type="password"
                    name="password"
                    value={teacherForm.password}
                    onChange={handleTeacherChange}
                    placeholder="Min 6 characters"
                    disabled={loading}
                  />
                </div>
                <div className="form-group">
                  <label>Confirm Password *</label>
                  <input
                    type="password"
                    name="confirmPassword"
                    value={teacherForm.confirmPassword}
                    onChange={handleTeacherChange}
                    placeholder="Confirm password"
                    disabled={loading}
                  />
                </div>
              </div>

              {error && <div className="error-message">{error}</div>}
              {success && <div className="success-message">{success}</div>}

              <div className="form-actions">
                <button type="submit" className="btn-primary" disabled={loading}>
                  {loading ? 'Creating...' : '✅ Create Teacher'}
                </button>
                <button type="button" className="btn-secondary" onClick={() => setShowAddTeacher(false)} disabled={loading}>
                  ❌ Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showAddStudent && (
        <AddStudent
          onStudentAdded={() => setShowAddStudent(false)}
          onCancel={() => setShowAddStudent(false)}
        />
      )}
      {showAddMaterial && (
        <AddMaterial
          onAdded={() => setShowAddMaterial(false)}
          onCancel={() => setShowAddMaterial(false)}
        />
      )}
      {showSendNotification && (
        <SendNotification
          onSent={() => setShowSendNotification(false)}
          onCancel={() => setShowSendNotification(false)}
        />
      )}
      {showAddMarks && (
        <div className="modal-overlay" onClick={() => setShowAddMarks(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '900px', maxHeight: '90vh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h2>Manage Student Marks</h2>
              <button onClick={() => setShowAddMarks(false)} className="btn-secondary" style={{ padding: '8px 12px' }}>
                ✕ Close
              </button>
            </div>
            <AddMarks onSuccess={() => {}} />
          </div>
        </div>
      )}
    </div>
  )
}

export default AdminDashboard