import React, { useState } from "react"
import axios from "axios"

function NLPAnalyzer() {
  const [message, setMessage] = useState("")
  const [analysis, setAnalysis] = useState(null)
  const [loading, setLoading] = useState(false)
  const [showDetails, setShowDetails] = useState(false)

  const handleAnalyze = async () => {
    if (!message.trim()) {
      alert("Please enter a message")
      return
    }

    setLoading(true)
    try {
      const response = await axios.post(
        `${process.env.REACT_APP_API_URL || "http://localhost:5000"}/ai/analyze`,
        { message }
      )
      setAnalysis(response.data)
    } catch (error) {
      console.error("Analysis error:", error)
      alert("Failed to analyze message")
    } finally {
      setLoading(false)
    }
  }

  const containerStyle = {
    border: "2px solid #e0e0e0",
    borderRadius: "8px",
    padding: "15px",
    marginTop: "20px",
    backgroundColor: "#f9f9f9"
  }

  const headerStyle = {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "15px"
  }

  const inputContainerStyle = {
    display: "flex",
    gap: "10px",
    marginBottom: "15px"
  }

  const tagsStyle = {
    display: "flex",
    flexWrap: "wrap",
    gap: "8px",
    marginTop: "8px"
  }

  const tagStyle = {
    backgroundColor: "#007bff",
    color: "white",
    padding: "4px 10px",
    borderRadius: "15px",
    fontSize: "12px"
  }

  const detailsStyle = {
    backgroundColor: "white",
    border: "1px solid #ddd",
    borderRadius: "4px",
    padding: "12px",
    marginTop: "12px",
    fontSize: "12px",
    maxHeight: showDetails ? "400px" : "0px",
    overflow: "hidden",
    transition: "max-height 0.3s ease",
    fontFamily: "monospace"
  }

  return (
    <div style={containerStyle}>
      <div style={headerStyle}>
        <h3>🔍 NLP Analyzer</h3>
        <small>Understand how the system interprets your commands</small>
      </div>

      <div style={inputContainerStyle}>
        <input
          type="text"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onKeyPress={(e) => e.key === "Enter" && handleAnalyze()}
          placeholder="Enter a command to analyze..."
          style={{
            flex: 1,
            padding: "10px",
            border: "1px solid #ddd",
            borderRadius: "4px"
          }}
          disabled={loading}
        />
        <button
          onClick={handleAnalyze}
          disabled={loading}
          style={{
            padding: "10px 20px",
            backgroundColor: loading ? "#ccc" : "#007bff",
            color: "white",
            border: "none",
            borderRadius: "4px",
            cursor: loading ? "not-allowed" : "pointer"
          }}
        >
          {loading ? "Analyzing..." : "Analyze"}
        </button>
      </div>

      {analysis && (
        <div>
          <div
            style={{
              backgroundColor: "#e8f5e9",
              border: "1px solid #4caf50",
              padding: "10px",
              borderRadius: "4px",
              marginBottom: "12px"
            }}
          >
            <strong>📊 Intent Detected:</strong> <span style={{ color: "#2e7d32" }}>{analysis.parsed.action.toUpperCase()}</span>
            <br />
            <strong>Confidence:</strong> <span style={{ color: "#2e7d32" }}>{analysis.confidence}</span>
          </div>

          <div>
            <strong>📋 Extracted Information:</strong>
            <div style={tagsStyle}>
              {analysis.analysis.entities.names.length > 0 && (
                <div style={tagStyle}>
                  👤 Names: {analysis.analysis.entities.names.join(", ")}
                </div>
              )}
              {analysis.analysis.entities.numbers.length > 0 && (
                <div style={tagStyle}>
                  🔢 Numbers: {analysis.analysis.entities.numbers.join(", ")}
                </div>
              )}
              {analysis.analysis.entities.departments.length > 0 && (
                <div style={tagStyle}>
                  🏢 Departments: {analysis.analysis.entities.departments.join(", ")}
                </div>
              )}
              {analysis.analysis.entities.verbs.length > 0 && (
                <div style={tagStyle}>
                  🔤 Verbs: {analysis.analysis.entities.verbs.join(", ")}
                </div>
              )}
            </div>
          </div>

          <div style={{ marginTop: "12px" }}>
            <strong>⚙️ Parsed Command:</strong>
            <pre
              style={{
                backgroundColor: "#f5f5f5",
                padding: "10px",
                borderRadius: "4px",
                fontSize: "11px",
                overflow: "auto",
                marginTop: "8px"
              }}
            >
              {JSON.stringify(analysis.parsed, null, 2)}
            </pre>
          </div>

          <button
            onClick={() => setShowDetails(!showDetails)}
            style={{
              marginTop: "10px",
              padding: "6px 12px",
              backgroundColor: "#666",
              color: "white",
              border: "none",
              borderRadius: "4px",
              cursor: "pointer",
              fontSize: "12px"
            }}
          >
            {showDetails ? "Hide" : "Show"} Detailed Analysis
          </button>

          <div style={detailsStyle}>
            <strong>Full NLP Analysis:</strong>
            <pre style={{ marginTop: "8px" }}>
              {JSON.stringify(analysis.analysis, null, 2)}
            </pre>
          </div>
        </div>
      )}
    </div>
  )
}

export default NLPAnalyzer
