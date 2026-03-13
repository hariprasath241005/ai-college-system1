import React, { useState } from "react"
import { useNavigate } from "react-router-dom"
import { useAuth } from "../context/AuthContext"
import AIChat from "../components/AIChat"
import { sendMessage } from "../api"
import "./Dashboard.css"

// Override styling for student dashboard
const studentHeaderStyle = {
  background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)'
}

function StudentDashboard() {
  const navigate = useNavigate()
  const { user, logout } = useAuth()
  const [materials, setMaterials] = useState([])
  const [notifications, setNotifications] = useState([])
  const [loadingMaterials, setLoadingMaterials] = useState(false)
  const [loadingNotifications, setLoadingNotifications] = useState(false)

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const fetchMaterials = async () => {
    setLoadingMaterials(true)
    try {
      const res = await sendMessage('show materials')
      setMaterials(res.materials || [])
    } catch (err) {
      console.error(err)
    } finally {
      setLoadingMaterials(false)
    }
  }

  const fetchNotifications = async () => {
    setLoadingNotifications(true)
    try {
      const res = await sendMessage('show notifications')
      setNotifications(res.notifications || [])
    } catch (err) {
      console.error(err)
    } finally {
      setLoadingNotifications(false)
    }
  }

  return (
    <div className="dashboard-container">
      <div className="dashboard-header" style={studentHeaderStyle}>
        <div>
          <h1>📚 Student Dashboard</h1>
          <p>Welcome, {user?.firstName || user?.username}! View your academics and attendance.</p>
        </div>
        <button className="logout-button" onClick={handleLogout}>🔴 Logout</button>
      </div>

      <div className="dashboard-content">
        <div className="sidebar">
          <div className="action-card">
            <h3>📖 What You Can Do</h3>
            <p style={{fontSize: '14px', color: '#666', marginBottom: '10px'}}>
              Students can view their information through the AI chat or use the buttons below.
            </p>
            <button className="action-button" disabled title="Ask the AI about your marks">
              📊 View Marks (via chat)
            </button>
            <button className="action-button" disabled title="Ask the AI about timetable">
              📅 View Timetable (via chat)
            </button>
            <button className="action-button" disabled title="Ask the AI about your attendance">
              ✅ Check Attendance (via chat)
            </button>
            <button className="action-button" onClick={() => fetchMaterials()}>
              📂 View Materials
            </button>
            <button className="action-button" onClick={() => fetchNotifications()}>
              🔔 View Notifications
            </button>
          </div>

          <div className="action-card">
            <h3>👤 Your Profile</h3>
            <div className="info-item">
              <strong>Name:</strong> {user?.firstName} {user?.lastName || ''}
            </div>
            <div className="info-item">
              <strong>Username:</strong> {user?.username}
            </div>
            <div className="info-item">
              <strong>Email:</strong> {user?.email}
            </div>
            <div className="info-item">
              <strong>Department:</strong> {user?.department || 'Not assigned'}
            </div>
            <div className="info-item">
              <strong>Role:</strong> <span style={{color: '#f5576c', fontWeight: 'bold'}}>{user?.role?.toUpperCase()}</span>
            </div>
          </div>

          <div className="action-card" style={{background: '#e6f3ff', borderLeft: '4px solid #667eea'}}>
            <h3 style={{color: '#667eea'}}>💡 Available Commands</h3>
            <p style={{fontSize: '13px', color: '#666', margin: '0 0 10px 0'}}>
              Try these commands in the chat:
            </p>
            <ul style={{fontSize: '12px', color: '#666', marginLeft: '15px', margin: '0'}}>
              <li>"Get timetable for CSE"</li>
              <li>"Show students"</li>
              <li>"Attendance of Hari"</li>
              <li>"View analytics"</li>
            </ul>
          </div>
        </div>

        <div className="main-content">
          <AIChat />
          {materials.length > 0 && (
            <div style={{marginTop: '20px'}}>
              <h2>📂 Study Materials</h2>
              <ul>
                {materials.map((m, idx) => (
                  <li key={idx}>
                    <strong>{m.title}</strong> {m.course && `(${m.course})`} - <em>{new Date(m.createdAt).toLocaleDateString()}</em>
                    {m.description && <div style={{fontSize:'smaller'}}>{m.description}</div>}
                  </li>
                ))}
              </ul>
            </div>
          )}
          {notifications.length > 0 && (
            <div style={{marginTop: '20px'}}>
              <h2>🔔 Notifications</h2>
              <ul>
                {notifications.map((n, idx) => (
                  <li key={idx}>
                    <strong>{n.message}</strong> <small>from {n.sender?.username}</small>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default StudentDashboard