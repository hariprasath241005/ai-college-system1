const express = require("express")
const router = express.Router()

const aiController = require("../controllers/aiController")
const { attendanceAnalytics } = require("../controllers/analyticsController")
const { generateTimetable } = require("../controllers/timetableController")
const nlpProcessor = require("../controllers/nlpProcessor")
const { authMiddleware } = require("../middleware/authMiddleware")

// AI Chat endpoint - requires authentication for teacher/admin commands
router.post("/chat", authMiddleware, aiController.processCommand)

// NLP Analysis endpoint - shows detailed NLP understanding
router.post("/analyze", (req, res) => {
  try {
    const { message } = req.body

    if (!message || message.trim() === "") {
      return res.status(400).json({ error: "Message cannot be empty" })
    }

    // Comprehensive NLP analysis
    const nlpAnalysis = nlpProcessor.understandQuery(message)
    const parsed = nlpProcessor.parse(message)

    res.json({
      message: "✅ NLP Analysis Complete",
      input: message,
      analysis: {
        intent: nlpAnalysis.intent,
        isQuestion: nlpAnalysis.isQuestion,
        isConcise: nlpAnalysis.isConcise,
        hasNegation: nlpAnalysis.hasNegation,
        tokens: nlpAnalysis.tokens,
        entities: nlpAnalysis.entities,
        extractedValues: nlpAnalysis.values
      },
      parsed: parsed,
      confidence: nlpAnalysis.intent !== "unknown" ? "HIGH" : "LOW"
    })
  } catch (error) {
    console.error("NLP Analysis error:", error)
    res.status(500).json({ error: "NLP analysis failed", details: error.message })
  }
})

// Analytics endpoint
router.get("/analytics/attendance", attendanceAnalytics)

// Timetable endpoint
router.get("/timetable/:course", (req, res) => {
  try {
    const timetable = generateTimetable(req.params.course)
    res.json(timetable)
  } catch (err) {
    res.status(500).json({ error: "Failed to generate timetable" })
  }
})

module.exports = router