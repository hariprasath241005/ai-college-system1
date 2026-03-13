import React, { useState } from "react"
import { sendMessage } from "../api"
import { useAuth } from "../context/AuthContext"
import NLPAnalyzer from "./NLPAnalyzer"

function AIChat() {
  const { token } = useAuth()
  const [message, setMessage] = useState("")
  const [messages, setMessages] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [showNLP, setShowNLP] = useState(false)

  const handleSend = async () => {
    if (!message.trim()) {
      setError("Message cannot be empty")
      return
    }

    setLoading(true)
    setError("")

    try {
      const response = await sendMessage(message)
      const botMessage = response.message || JSON.stringify(response)
      
      setMessages([
        ...messages,
        { type: "user", text: message },
        { type: "bot", text: botMessage, raw: response }
      ])
      setMessage("")
    } catch (err) {
      setError("Failed to send message: " + (err.response?.data?.error || err.message))
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleKeyPress = (e) => {
    if (e.key === "Enter" && !loading) {
      handleSend()
    }
  }

  const clearChat = () => {
    setMessages([])
    setError("")
  }

  return (
    <div style={{ marginTop: "20px" }}>
      <div style={{ border: "1px solid #ddd", padding: "15px", borderRadius: "8px", maxWidth: "100%" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "15px" }}>
          <h3>💬 AI Assistant</h3>
          <button
            onClick={() => setShowNLP(!showNLP)}
            style={{
              padding: "6px 12px",
              backgroundColor: showNLP ? "#4caf50" : "#999",
              color: "white",
              border: "none",
              borderRadius: "4px",
              cursor: "pointer",
              fontSize: "12px"
            }}
          >
            {showNLP ? "Hide" : "Show"} NLP Analysis
          </button>
        </div>

        {showNLP && <NLPAnalyzer />}

        <div style={{
          height: "300px",
          overflowY: "auto",
          marginBottom: "10px",
          backgroundColor: "#f5f5f5",
          padding: "10px",
          borderRadius: "4px",
          border: "1px solid #ddd"
        }}>
          {messages.length === 0 && (
            <p style={{ color: "#999", textAlign: "center", marginTop: "130px" }}>
              💭 No messages yet. Start chatting!
            </p>
          )}
          {messages.map((msg, idx) => (
            <div key={idx} style={{ marginBottom: "10px", textAlign: msg.type === "user" ? "right" : "left" }}>
              <span style={{
                backgroundColor: msg.type === "user" ? "#007bff" : "#e9ecef",
                color: msg.type === "user" ? "white" : "black",
                padding: "8px 12px",
                borderRadius: "4px",
                display: "inline-block",
                maxWidth: "70%",
                wordBreak: "break-word",
                textAlign: "left"
              }}>
                {msg.text}
              </span>
            </div>
          ))}
        </div>

        {error && (
          <div style={{
            color: "red",
            marginBottom: "10px",
            fontSize: "12px",
            backgroundColor: "#ffebee",
            padding: "8px",
            borderRadius: "4px"
          }}>
            ❌ {error}
          </div>
        )}

        <div style={{ display: "flex", gap: "10px" }}>
          <input
            type="text"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Ask AI... (e.g., 'add student hari to cse')"
            disabled={loading}
            style={{
              flex: 1,
              padding: "8px",
              borderRadius: "4px",
              border: "1px solid #ddd"
            }}
          />
          <button
            onClick={handleSend}
            disabled={loading}
            style={{
              padding: "8px 15px",
              backgroundColor: loading ? "#ccc" : "#007bff",
              color: "white",
              border: "none",
              borderRadius: "4px",
              cursor: loading ? "not-allowed" : "pointer"
            }}
          >
            {loading ? "..." : "Send"}
          </button>
          <button
            onClick={clearChat}
            style={{
              padding: "8px 15px",
              backgroundColor: "#f44336",
              color: "white",
              border: "none",
              borderRadius: "4px",
              cursor: "pointer",
              fontSize: "12px"
            }}
          >
            Clear
          </button>
        </div>

        <small style={{ display: "block", marginTop: "10px", color: "#666" }}>
          💡 Try: "show students", "attendance of hari", "get timetable for cse", "show analytics"
        </small>
      </div>
    </div>
  )
}

export default AIChat