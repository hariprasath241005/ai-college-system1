import React, { useState } from 'react'
import { sendMessage } from '../api'
import './SendNotification.css'

function SendNotification({ onSent, onCancel }) {
  const [recipient, setRecipient] = useState('')
  const [messageText, setMessageText] = useState('')
  const [status, setStatus] = useState(null)

  const handleSubmit = async () => {
    if (!messageText) {
      setStatus('Message cannot be empty')
      return
    }
    let command = ''
    if (recipient.toLowerCase() === 'all' || recipient === '') {
      command = `notify all \"${messageText}\"`
    } else {
      command = `send message to ${recipient} \"${messageText}\"`
    }
    try {
      await sendMessage(command)
      setStatus('Notification sent')
      if (onSent) onSent()
    } catch (err) {
      setStatus(err.response?.data?.error || 'Failed to send')
    }
  }

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <h2>Send Notification</h2>
        {status && <p className="status-message">{status}</p>}
        <input
          type="text"
          placeholder="Recipient username or 'all'"
          value={recipient}
          onChange={e => setRecipient(e.target.value)}
        />
        <textarea
          placeholder="Message content"
          value={messageText}
          onChange={e => setMessageText(e.target.value)}
        />
        <div className="modal-actions">
          <button onClick={handleSubmit}>Send</button>
          <button onClick={onCancel}>Cancel</button>
        </div>
      </div>
    </div>
  )
}

export default SendNotification
