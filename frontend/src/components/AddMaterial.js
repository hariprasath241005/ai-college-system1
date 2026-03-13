import React, { useState } from 'react'
import { sendMessage } from '../api'
import './AddMaterial.css'

function AddMaterial({ onAdded, onCancel }) {
  const [title, setTitle] = useState('')
  const [course, setCourse] = useState('')
  const [message, setMessage] = useState(null)

  const handleSubmit = async () => {
    if (!title) {
      setMessage('Title is required')
      return
    }
    try {
      await sendMessage(`add material "${title}"${course ? ` to ${course}` : ''}`)
      setMessage('Material added successfully')
      if (onAdded) onAdded()
    } catch (err) {
      setMessage(err.response?.data?.error || 'Failed to add material')
    }
  }

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <h2>Add Study Material</h2>
        {message && <p className="status-message">{message}</p>}
        <input
          type="text"
          placeholder="Title (put in quotes)"
          value={title}
          onChange={e => setTitle(e.target.value)}
        />
        <input
          type="text"
          placeholder="Course (optional, e.g., CSE)"
          value={course}
          onChange={e => setCourse(e.target.value)}
        />
        <div className="modal-actions">
          <button onClick={handleSubmit}>Add</button>
          <button onClick={onCancel}>Cancel</button>
        </div>
      </div>
    </div>
  )
}

export default AddMaterial
