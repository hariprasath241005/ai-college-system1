import React, { useState } from "react"
import { useNavigate } from "react-router-dom"
import { useAuth } from "../context/AuthContext"
import AIChat from "../components/AIChat"
import AddStudent from "../components/AddStudent"
import AddMaterial from "../components/AddMaterial"
import SendNotification from "../components/SendNotification"
import AddMarks from "../components/AddMarks"
import "./Dashboard.css"

function TeacherDashboard() {
  const navigate = useNavigate()
  const { user, token, logout } = useAuth()
  const [showAddStudent, setShowAddStudent] = useState(false)
  const [showAddMaterial, setShowAddMaterial] = useState(false)
  const [showSendNotification, setShowSendNotification] = useState(false)
  const [showAddMarks, setShowAddMarks] = useState(false)

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <div>
          <h1>👩‍🏫 Teacher Dashboard</h1>
          <p>Welcome, {user?.firstName || user?.username}! Create students and manage your classes.</p>
        </div>
        <button className="logout-button" onClick={handleLogout}>🔴 Logout</button>
      </div>

      <div className="dashboard-content">
        <div className="sidebar">
          <div className="action-card">
            <h3>👥 Class Management</h3>
            <button className="action-button" onClick={() => setShowAddStudent(true)}>
              ➕ Create Student
            </button>
            <button className="action-button">
              📋 View Students
            </button>
            <button className="action-button">
              📊 View Attendance
            </button>
            <button className="action-button" onClick={() => setShowAddMaterial(true)}>
              📂 Add Material
            </button>
            <button className="action-button" onClick={() => setShowSendNotification(true)}>
              📣 Send Notification
            </button>
            <button className="action-button" onClick={() => setShowAddMarks(true)}>
              📊 Add Student Marks
            </button>
          </div>

          <div className="action-card">
            <h3>📊 System Info</h3>
            <div className="info-item">
              <strong>Your Role:</strong> {user?.role?.toUpperCase()}
            </div>
            {user?.assignedDepartments && user.assignedDepartments.length > 0 && (
              <div className="info-item">
                <strong>Departments:</strong> {user.assignedDepartments.join(', ')}
              </div>
            )}
          </div>
        </div>

        <div className="main-content">
          <AIChat />
        </div>
      </div>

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
    </div>
  )
}

export default TeacherDashboard