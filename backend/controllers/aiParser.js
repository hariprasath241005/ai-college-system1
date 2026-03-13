require("dotenv").config()
const { GoogleGenerativeAI } = require("@google/generative-ai")
const nlpProcessor = require("./nlpProcessor")

// Enhanced fallback parser using advanced NLP
const nlpParseCommand = (message) => {
  try {
    console.log("🤖 Starting NLP analysis for:", message)
    
    // Use advanced NLP processor
    const command = nlpProcessor.parse(message)
    
    if (command.action !== "unknown") {
      console.log("✅ NLP successfully parsed command:", command)
      return JSON.stringify(command)
    }

    // Fallback to regex if NLP is uncertain
    console.log("⚠️ NLP uncertain, trying fallback regex parser")
    return simpleParseCommand(message)
  } catch (error) {
    console.warn("⚠️ NLP processing error:", error.message)
    return simpleParseCommand(message)
  }
}

// Simple fallback parser for basic patterns
const simpleParseCommand = (message) => {
  const lowerMessage = message.toLowerCase().trim()

  // 1. Add student patterns
  if (lowerMessage.match(/add\s+(?:student\s+)?(\w+).*?(?:to|in|for)\s+(\w+)/i)) {
    const match = lowerMessage.match(/add\s+(?:student\s+)?(\w+).*?(?:to|in|for)\s+(\w+)/i)
    return JSON.stringify({
      action: "add_student",
      name: match[1],
      course: match[2].toUpperCase()
    })
  }

  // 2. Show/List students
  if (lowerMessage.match(/(?:show|list|view|get).*?students?(?:\s+list)?/i)) {
    return JSON.stringify({ action: "show_students" })
  }

  // 3. Attendance patterns
  if (lowerMessage.match(/(?:mark|set|check).*?attendance.*?(?:for|of|to)?\s+(\w+)|attendance\s+(?:of|for)?\s+(\w+)/i)) {
    const match = lowerMessage.match(/(?:mark|set|check).*?attendance.*?(?:for|of|to)?\s+(\w+)|attendance\s+(?:of|for)?\s+(\w+)/i)
    const name = match[1] || match[2]
    const attendanceMatch = lowerMessage.match(/(\d+)\s*%?/)
    const attendance = attendanceMatch ? parseInt(attendanceMatch[1]) : 100
    
    return JSON.stringify({
      action: "mark_attendance",
      name: name,
      attendance: attendance
    })
  }

  // 4. Timetable patterns
  if (lowerMessage.match(/(?:show|get|display|view).*?timetable|timetable.*?(?:for|of)?\s+(\w+)|\btimetable\b/i)) {
    const courseMatch = lowerMessage.match(/timetable.*?(?:for|of)\s+(\w+)|(?:for|of)\s+([A-Za-z]+)(?:\s|$)|timetable\s+(\w+)/i)
    let course = "CSE"
    if (courseMatch) {
      course = (courseMatch[1] || courseMatch[2] || courseMatch[3] || "CSE").toUpperCase()
    }
    
    return JSON.stringify({
      action: "get_timetable",
      course: course
    })
  }

  // 5. Analytics/Report patterns
  if (lowerMessage.match(/(?:show|get|view).*?(?:analytics|report|statistics|attendance\s+report)/i)) {
    return JSON.stringify({ action: "get_analytics" })
  }

  // 6. Material patterns
  // expecting: add material "Title" to CSE
  if (lowerMessage.match(/(?:add|upload|share)\s+material/i)) {
    const titleMatch = message.match(/"([^"]+)"/)
    const courseMatch = lowerMessage.match(/to\s+(cse|ece|mech|civil|it|btb|cs|be|btech|b\.tech)/i)
    return JSON.stringify({ action: "add_material", title: titleMatch ? titleMatch[1] : null, course: courseMatch ? courseMatch[1].toUpperCase() : null })
  }
  if (lowerMessage.match(/(?:show|view|list).*?materials?/i)) {
    const courseMatch = lowerMessage.match(/materials?.*?for\s+(\w+)/i)
    return JSON.stringify({ action: "show_materials", course: courseMatch ? courseMatch[1].toUpperCase() : null })
  }

  // 7. Marks/Grades patterns
  // Examples: "Add 85 marks for Hari in Mathematics", "Set Priya's marks to 90 in Physics"
  if (lowerMessage.match(/(?:add|set|give|edit|update).*?(?:marks|score|grade).*?(?:for|to|of)?\s+(\w+)|(?:for|to|of)\s+(\w+).*?(?:marks|score|grade)/i)) {
    const nameMatch = lowerMessage.match(/(?:(?:marks|score|grade).*?(?:for|to|of)?\s+(\w+)|(?:for|to|of)\s+(\w+))/i)
    const marksMatch = lowerMessage.match(/(\d+)\s*(?:marks|score|grade|out\s+of)?/)
    const subjectMatch = lowerMessage.match(/(?:in|for|subject)\s+(\w+)/i)
    
    return JSON.stringify({
      action: "add_marks",
      name: nameMatch ? (nameMatch[1] || nameMatch[2]) : null,
      marks: marksMatch ? parseInt(marksMatch[1]) : 0,
      subject: subjectMatch ? subjectMatch[1] : "General"
    })
  }

  // Show student marks
  if (lowerMessage.match(/(?:show|view|display|get).*?(?:marks|grades|scores).*?(?:for|of)?\s+(\w+)|(?:for|of)?\s+(\w+).*?(?:marks|grades|scores)/i)) {
    const nameMatch = lowerMessage.match(/(?:marks|grades|scores).*?(?:for|of)?\s+(\w+)|(?:for|of)?\s+(\w+)/i)
    return JSON.stringify({
      action: "show_marks",
      name: nameMatch ? (nameMatch[1] || nameMatch[2]) : null
    })
  }

  // 8. Notification patterns
  if (lowerMessage.match(/(?:send|notify|announcement|broadcast)/i)) {
    const allMatch = lowerMessage.match(/all/i)
    const recipientMatch = message.match(/to\s+([A-Za-z]+)/i)
    const msgMatch = message.match(/"([^"]+)"/)
    return JSON.stringify({ action: "send_notification", recipient: allMatch ? 'all' : recipientMatch ? recipientMatch[1] : null, message: msgMatch ? msgMatch[1] : null })
  }
  if (lowerMessage.match(/(?:show|view|check).*?(?:notifications|messages|announcements)/i)) {
    return JSON.stringify({ action: "show_notifications" })
  }

  return JSON.stringify({ action: "unknown" })
}

// Google Gemini API parser with NLP fallback
const parseWithGemini = async(message) => {
  // Try NLP first (fast, local)
  const nlpResult = nlpParseCommand(message)
  const nlpCommand = JSON.parse(nlpResult)
  
  if (nlpCommand.action !== "unknown") {
    console.log("✅ Using NLP-parsed command")
    return nlpResult
  }

  // If NLP is uncertain, try Gemini API
  if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === "your_gemini_api_key_here") {
    console.log("📝 NLP processing without Gemini API")
    return nlpResult
  }

  try {
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY)
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" })

    const prompt = `
You are an expert at understanding college management commands in natural English.

Supported actions:
- add_student: Add a new student {action, name, course}
- show_students: List all students {action}
- mark_attendance: Mark attendance {action, name, attendance}
- get_timetable: Get class timetable {action, course}
- get_analytics: Get attendance analytics {action}
- add_marks: Add student marks {action, name, marks}

IMPORTANT: Respond ONLY with valid JSON, no other text.

Examples:
1. "Add student Hari to CSE" → {"action":"add_student","name":"Hari","course":"CSE"}
2. "What is hari's attendance?" → {"action":"mark_attendance","name":"hari","attendance":100}
3. "Can you give me the CSE timetable?" → {"action":"get_timetable","course":"CSE"}
4. "Show me all students" → {"action":"show_students"}
5. "I want to view the attendance report" → {"action":"get_analytics"}
6. "Set Priya's marks to 85" → {"action":"add_marks","name":"Priya","marks":85}

User message: "${message}"

Analyze the message and extract:
- intent (action)
- student name if mentioned
- course/department if mentioned
- percentage/marks if mentioned

Respond with ONLY JSON.
`

    const result = await model.generateContent(prompt)
    const text = result.response.text().trim()
    
    console.log("🤖 Gemini API response:", text)
    
    // Extract JSON from response
    const jsonMatch = text.match(/\{[\s\S]*\}/)
    if (jsonMatch) {
      return jsonMatch[0]
    }
    
    console.log("⚠️ Could not extract JSON from Gemini, using NLP result")
    return nlpResult
  } catch (error) {
    console.warn("⚠️ Gemini API error:", error.message)
    console.log("📝 Using NLP parser instead")
    return nlpResult
  }
}

exports.parseCommand = parseWithGemini