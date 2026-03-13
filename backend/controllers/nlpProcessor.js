const compromise = require("compromise")
const natural = require("natural")

/**
 * Advanced NLP Processor for understanding English commands
 * Supports entity extraction, intent recognition, and semantic analysis
 */

class NLPProcessor {
  constructor() {
    this.tokenizer = new natural.WordTokenizer()
    this.classifier = new natural.BayesClassifier()
    this.initializeClassifier()
  }

  /**
   * Initialize Bayes classifier with training data for intent recognition
   */
  initializeClassifier() {
    // Add student intents
    this.classifier.addDocument("add student hari to cse", "add_student")
    this.classifier.addDocument("register new student", "add_student")
    this.classifier.addDocument("enroll student in course", "add_student")
    this.classifier.addDocument("add name to course", "add_student")
    this.classifier.addDocument("create student account", "add_student")

    // Show students intents
    this.classifier.addDocument("show all students", "show_students")
    this.classifier.addDocument("list students", "show_students")
    this.classifier.addDocument("view students", "show_students")
    this.classifier.addDocument("get all students", "show_students")
    this.classifier.addDocument("display student list", "show_students")

    // Teacher creation intents
    this.classifier.addDocument("create teacher arun", "create_teacher")
    this.classifier.addDocument("add teacher", "create_teacher")
    this.classifier.addDocument("register teacher", "create_teacher")
    this.classifier.addDocument("create new teacher", "create_teacher")
    this.classifier.addDocument("add new teacher to system", "create_teacher")

    // Attendance intents
    this.classifier.addDocument("mark attendance", "mark_attendance")
    this.classifier.addDocument("attendance of student", "mark_attendance")
    this.classifier.addDocument("set attendance", "mark_attendance")
    this.classifier.addDocument("update attendance", "mark_attendance")
    this.classifier.addDocument("check attendance", "mark_attendance")

    // Timetable intents
    this.classifier.addDocument("show timetable", "get_timetable")
    this.classifier.addDocument("get schedule", "get_timetable")
    this.classifier.addDocument("view class timing", "get_timetable")
    this.classifier.addDocument("display timetable", "get_timetable")

    // Analytics intents
    this.classifier.addDocument("show analytics", "get_analytics")
    this.classifier.addDocument("get attendance report", "get_analytics")
    this.classifier.addDocument("view statistics", "get_analytics")
    this.classifier.addDocument("display analytics", "get_analytics")

    // Marks intents
    this.classifier.addDocument("add marks for student", "add_marks")
    this.classifier.addDocument("update student grades", "add_marks")
    this.classifier.addDocument("set marks", "add_marks")

    // Study material intents
    this.classifier.addDocument("add study material", "add_material")
    this.classifier.addDocument("upload material", "add_material")
    this.classifier.addDocument("share notes", "add_material")
    this.classifier.addDocument("add material to cse", "add_material")
    this.classifier.addDocument("add material to students", "add_material")

    this.classifier.addDocument("show materials", "show_materials")
    this.classifier.addDocument("view study material", "show_materials")
    this.classifier.addDocument("list materials", "show_materials")

    // Notification intents
    this.classifier.addDocument("send message to student", "send_notification")
    this.classifier.addDocument("notify student", "send_notification")
    this.classifier.addDocument("announcement to all", "send_notification")
    this.classifier.addDocument("notify all students", "send_notification")
    this.classifier.addDocument("broadcast message", "send_notification")
    this.classifier.addDocument("send notification to all", "send_notification")
    this.classifier.addDocument("send notification", "send_notification")
    this.classifier.addDocument("notify all", "send_notification")
    this.classifier.addDocument("broadcast to all", "send_notification")
    this.classifier.addDocument("announcement for all", "send_notification")

    this.classifier.addDocument("show notifications", "show_notifications")
    this.classifier.addDocument("view messages", "show_notifications")
    this.classifier.addDocument("check announcements", "show_notifications")
    this.classifier.addDocument("view notifications", "show_notifications")
    this.classifier.addDocument("list notifications", "show_notifications")

    this.classifier.train()
  }

  /**
   * Extract named entities from text using compromise
   */
  extractEntities(text) {
    const doc = compromise(text)
    const departments = ['cse', 'ece', 'mech', 'civil', 'it', 'btb', 'cs', 'be', 'btech', 'b.tech']

    // Extract potential names - try compromise first, then fallback to capitalized words
    let namesList = doc.people().out("text").split(",").map(n => n.trim()).filter(n => n)
    
    // If no names found by compromise, extract capitalized words (for non-English names)
    if (namesList.length === 0) {
      const capitalizedWords = text.match(/\b[A-Z][a-z]+\b/g) || []
      namesList = capitalizedWords.filter(
        word => !departments.includes(word.toLowerCase()) && 
                 !['Student', 'Students', 'Course', 'Attendance', 'Marks', 'Timetable', 'Analytics'].includes(word)
      )
    }

    // Extract department nouns (filter out non-department nouns)
    let departmentsList = doc.match("#Noun+")
      .out("text")
      .split(",")
      .map(d => d.trim())
      .filter(d => d && departments.includes(d.toLowerCase()))

    return {
      names: namesList,
      departments: departmentsList,
      numbers: doc.numbers().out("text").split(",").map(n => n.trim()).filter(n => n),
      verbs: doc.verbs().out("text").split(",").map(v => v.trim()).filter(v => v),
      adjectives: doc.adjectives().out("text").split(",").map(a => a.trim()).filter(a => a)
    }
  }

  /**
   * Recognize intent using Bayes classifier
   */
  recognizeIntent(text) {
    return this.classifier.classify(text.toLowerCase())
  }

  /**
   * Extract specific values like names, courses, percentages
   * Intent-aware extraction to handle various sentence structures
   */
  extractValues(text) {
    const lowerText = text.toLowerCase()
    const departments = ['cse', 'ece', 'mech', 'civil', 'it', 'btb', 'cs', 'be', 'btech', 'b.tech']
    
    let name = null
    let course = null
    let percentage = null
    let number = null
    let title = null
    let message = null
    let recipient = null

    // ===== COURSE/DEPARTMENT EXTRACTION (Higher Priority) =====
    // Match full department patterns first
    const courseMatch = text.match(/\b(cse|ece|mech|civil|it|btb|cs|be|btech|b\.?tech)\b/i)
    if (courseMatch) {
      course = courseMatch[1].toUpperCase()
        .replace(/B\.?TECH/, 'B.TECH')
        .replace(/^CS$/, 'CSE')  // Normalize CS to CSE
        .replace(/^BE$/, 'B.TECH')
    }

    // ===== NAME EXTRACTION (Multiple Pattern Priority) =====
    
    // Pattern 1: "add [NAME] to/in [COURSE]" - extract word after action before course
    if (course) {
      const coursePos = lowerText.indexOf(course.toLowerCase())
      const beforeCourse = text.substring(0, coursePos).trim()
      
      // Remove action words from beginning
      let nameCandidate = beforeCourse
        .replace(/^(add|show|mark|check|get|display|tell|find|list|what|who|when|where|how)\s+/i, '')
        .replace(/\s+(to|in|for|at|from|of)\s*$/i, '')
        .trim()
      
      // Extract capitalized words or first word as name
      if (nameCandidate) {
        const words = nameCandidate.split(/\s+/)
        // Take first capitalized word or last word
        const capitalizedWord = words.find(w => /^[A-Z]/.test(w))
        name = capitalizedWord || words[words.length - 1]
      }
    }

    // Pattern 2: "attendance for [NAME]" or "[ACTION] for [NAME]"
    if (!name) {
      const forMatch = text.match(/\b(?:for|of)\s+([A-Za-z]+)\b/i)
      if (forMatch) {
        const candidate = forMatch[1]
        // Only use if not a department name
        if (!departments.includes(candidate.toLowerCase())) {
          name = candidate
        }
      }
    }

    // Pattern 3: First capitalized word (fallback for "Ayyanar" at start)
    if (!name) {
      const capsMatch = text.match(/\b([A-Z][a-z]+)\b/)
      if (capsMatch && !departments.includes(capsMatch[1].toLowerCase())) {
        name = capsMatch[1]
      }
    }

    // Pattern 4: Word after "add" action (for "add student" context)
    // Skip if it's a reserved keyword like "teacher", "student", "course", etc.
    if (!name && lowerText.includes('add')) {
      const afterAdd = text.replace(/^add\s+/i, '').trim()
      const words = afterAdd.split(/\s+/)
      const candidate = words[0]
      const reservedKeywords = ['teacher', 'student', 'course', 'to', 'the', 'a', 'an']
      if (candidate && !departments.includes(candidate.toLowerCase()) && !reservedKeywords.includes(candidate.toLowerCase())) {
        name = candidate
      }
    }

    // Pattern 5: "create teacher [NAME]" or "add teacher [NAME]"
    if (!name && /(?:create|add)\s+teacher\s+([A-Za-z]+)/i.test(lowerText)) {
      const createMatch = text.match(/(?:create|add)\s+teacher\s+([A-Za-z]+)/i)
      if (createMatch) {
        const candidate = createMatch[1]
        if (!departments.includes(candidate.toLowerCase())) {
          name = candidate
        }
      }
    }

    // material extraction: title and optional course
    const materialMatch = text.match(/(?:add|upload|share)\s+material\s+"([^"]+)"(?:\s+to\s+(cse|ece|mech|civil|it|btb|cs|be|btech|b\.tech))?/i)
    if (materialMatch) {
      title = materialMatch[1]
      if (materialMatch[2]) {
        course = materialMatch[2].toUpperCase()
      }
    }

    // notification extraction: recipient and message
    const notifyAll = /notify\s+all|send\s+(?:notification\s+)?to\s+all|broadcast/i.test(text) || /announcement/i.test(lowerText)
    if (notifyAll) {
      recipient = 'all'
      // Try to extract message from quotes first
      let msgMatch = text.match(/"([^"]+)"/)
      if (msgMatch) {
        message = msgMatch[1]
      } else {
        // Try to extract after action words
        msgMatch = text.match(/(?:say|message|announce|send)\s+"([^"]+)"/i)
        if (msgMatch) {
          message = msgMatch[1]
        }
      }
    } else {
      // Specific recipient
      const notifMatch = text.match(/(?:send|notify)\s+(?:notification\s+)?to\s+([A-Za-z]+)(?:\s*:\s*|\s+saying\s+|\s+message\s+|\s*)([\s\S]*)/i)
      if (notifMatch) {
        recipient = notifMatch[1]
        let msgText = notifMatch[2]
        // Extract from quotes if present
        const quotedMsg = msgText.match(/"([^"]+)"/)
        message = quotedMsg ? quotedMsg[1] : msgText.trim()
      }
    }

    // ===== PERCENTAGE/MARKS EXTRACTION =====
    const percentMatch = text.match(/(\d+)\s*%/)
    if (percentMatch) {
      percentage = parseInt(percentMatch[1])
    }

    // Extract numbers (for marks, attendance % if no % sign)
    const numberMatch = text.match(/\b(\d{1,3})\b/)
    if (numberMatch) {
      number = parseInt(numberMatch[1])
    }

    return {
      name,
      course,
      percentage,
      number,
      title,
      message,
      recipient,
      originalText: text
    }
  }

  /**
   * Parse natural language and extract structured command
   */
  parse(message) {
    console.log("🔍 NLP Processing:", message)

    // Recognize intent
    const intent = this.recognizeIntent(message)
    console.log("📊 Detected Intent:", intent)

    // Extract entities
    const entities = this.extractEntities(message)
    console.log("🏷️ Extracted Entities:", entities)

    // Extract specific values
    const values = this.extractValues(message)
    console.log("📋 Extracted Values:", values)

    // Build command based on intent
    const command = this.buildCommand(intent, values, entities)
    console.log("✅ Built Command:", command)

    return command
  }

  /**
   * Build structured command from intent and values
   */
  buildCommand(intent, values, entities) {
    const command = { action: intent }

    // Helper to normalize names
    const normalizeName = (name) => {
      if (!name) return null
      // Capitalize first letter of each word
      return name
        .toLowerCase()
        .split(/\s+/)
        .map((word, idx) => idx === 0 ? word.charAt(0).toUpperCase() + word.slice(1) : word)
        .join(' ')
    }

    switch (intent) {
      case "add_student":
        // Priority: extracted values > entities > null (require explicit name)
        let studentName = values.name || 
                         (entities.names && entities.names[0])
        
        if (!studentName) {
          return {
            action: "add_student",
            name: null,
            course: null,
            error: "Could not extract student name from command"
          }
        }

        studentName = normalizeName(studentName)
        const studentCourse = values.course || 
                             (entities.departments && entities.departments[0]?.toUpperCase()) || 
                             "CSE"
        
        return {
          action: "add_student",
          name: studentName,
          course: studentCourse
        }

      case "mark_attendance":
        let attendanceName = values.name || 
                            (entities.names && entities.names[0])
        
        if (!attendanceName) {
          return {
            action: "mark_attendance",
            name: null,
            error: "Could not extract student name from command"
          }
        }

        attendanceName = normalizeName(attendanceName)
        const attendanceValue = values.percentage || values.number || 100
        
        return {
          action: "mark_attendance",
          name: attendanceName,
          attendance: Math.min(100, Math.max(0, attendanceValue))
        }

      case "add_marks":
        let marksName = values.name || 
                       (entities.names && entities.names[0])
        
        if (!marksName) {
          return {
            action: "add_marks",
            name: null,
            error: "Could not extract student name from command"
          }
        }

        marksName = normalizeName(marksName)
        const marksValue = values.percentage || values.number || 0
        
        return {
          action: "add_marks",
          name: marksName,
          marks: Math.min(100, Math.max(0, marksValue))
        }

      case "get_timetable":
        const timetableCourse = values.course || 
                               (entities.departments && entities.departments[0]?.toUpperCase()) || 
                               "CSE"
        
        return {
          action: "get_timetable",
          course: timetableCourse
        }

      case "show_students":
        return { action: "show_students" }

      case "get_analytics":
        return { action: "get_analytics" }

      case "add_material":
        return {
          action: "add_material",
          title: values.title || null,
          course: values.course || 
                 (entities.departments && entities.departments[0]?.toUpperCase()) ||
                 null
        }

      case "show_materials":
        return {
          action: "show_materials",
          course: values.course || 
                 (entities.departments && entities.departments[0]?.toUpperCase()) ||
                 null
        }

      case "send_notification":
        return {
          action: "send_notification",
          recipient: values.recipient || null,
          message: values.message || null
        }

      case "show_notifications":
        return { action: "show_notifications" }

      case "create_teacher":
        let teacherName = values.name || 
                         (entities.names && entities.names[0])
        
        if (!teacherName) {
          return {
            action: "create_teacher",
            name: null,
            error: "Could not extract teacher name from command"
          }
        }

        teacherName = normalizeName(teacherName)
        
        return {
          action: "create_teacher",
          firstName: teacherName,
          email: null, // Will be auto-generated
          password: null // Will need to be generated
        }

      default:
        return { action: "unknown", error: "Could not determine command" }
    }
  }

  /**
   * Understand complex questions and queries
   */
  understandQuery(text) {
    const lowerText = text.toLowerCase()
    const query = {
      originalText: text,
      intent: this.recognizeIntent(text),
      tokens: this.tokenizer.tokenize(text),
      entities: this.extractEntities(text),
      values: this.extractValues(text),
      isQuestion: text.trim().endsWith("?"),
      isConcise: text.split(" ").length < 5,
      hasNegation: /not|no|doesn't|don't|can't|won't/.test(lowerText),
      hasNegativeKeywords: lowerText.includes("don't") || lowerText.includes("not")
    }

    return query
  }

  /**
   * Generate natural language response based on command
   */
  generateResponse(action, result) {
    const responses = {
      add_student: `✅ Successfully added student ${result.name || "Unknown"} to ${result.course || "CSE"}`,
      show_students: `📋 Found ${result.count || 0} student(s) in the system`,
      mark_attendance: `✅ Marked ${result.attendance || 100}% attendance for ${result.name || "Unknown"}`,
      get_timetable: `📅 Timetable for ${result.course || "CSE"} has been generated`,
      get_analytics: `📊 Analytics report generated with ${result.totalStudents || 0} students`,
      add_marks: `✅ Added ${result.marks || 0} marks for ${result.name || "Unknown"}`
    }

    return responses[action] || "Command executed, but no specific response available"
  }
}

module.exports = new NLPProcessor()
