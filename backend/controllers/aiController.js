const Student = require("../models/Student")
const User = require("../models/User")
const StudyMaterial = require("../models/StudyMaterial")
const Notification = require("../models/Notification")
const { parseCommand } = require("./aiParser")
const { generateTimetable } = require("./timetableController")
const { attendanceAnalytics } = require("./analyticsController")

exports.processCommand = async(req, res) => {
  try {
    const message = req.body.message

    if (!message || message.trim() === "") {
      return res.status(400).json({ error: "Message cannot be empty" })
    }

    console.log("Command:", message)

    // Parse command using AI
    const parsedResult = await parseCommand(message)
    let action

    try {
      action = JSON.parse(parsedResult)
    } catch (e) {
      console.error("Parse error:", e)
      action = { action: "unknown" }
    }

    console.log("Parsed action:", action)

    // Handle add_student action (admin and teacher only)
    if (action.action === "add_student") {
      // Check if user is authenticated and has appropriate role
      const userId = req.user?.id
      const user = userId ? await User.findById(userId) : null
      
      if (!user || (user.role !== "admin" && user.role !== "teacher")) {
        return res.status(403).json({ 
          error: "❌ Only admins and teachers can add students. Please use the appropriate dashboard."
        })
      }

      if (!action.name || !action.course) {
        return res.status(400).json({ 
          error: "Could not extract student name and/or course from command",
          hint: "Try: 'add student Hari to CSE' or 'add Ayyanar in IT'"
        })
      }

      const existingStudent = await Student.findOne({ name: new RegExp(`^${action.name}$`, "i") })
      if (existingStudent) {
        return res.json({ message: `Student ${action.name} already exists` })
      }

      const student = new Student({
        name: action.name,
        course: action.course,
        attendance: 0,
        marks: 0
      })

      await student.save()
      return res.json({ message: `✅ Student ${action.name} added successfully to ${action.course}` })
    }

    // Handle show_students action
    if (action.action === "show_students") {
      const students = await Student.find().select("name course attendance marks")
      if (students.length === 0) {
        return res.json({ message: "No students found in the system", students: [] })
      }
      return res.json({ 
        message: `Found ${students.length} student(s)`,
        students: students 
      })
    }

    // Handle mark_attendance action (admin and teacher only)
    if (action.action === "mark_attendance") {
      // Check if user is authenticated and has appropriate role
      const userId = req.user?.id
      const user = userId ? await User.findById(userId) : null
      
      if (!user || (user.role !== "admin" && user.role !== "teacher")) {
        return res.status(403).json({ 
          error: "❌ Only admins and teachers can mark attendance."
        })
      }

      if (!action.name) {
        return res.status(400).json({ 
          error: "Could not extract student name from command",
          hint: "Try: 'attendance for Hari' or 'mark attendance of Ayyanar as 90%'"
        })
      }

      const attendance = Math.min(100, Math.max(0, action.attendance || 100))
      const student = await Student.findOne({ name: new RegExp(`^${action.name}$`, "i") })
      
      if (!student) {
        return res.json({ message: `❌ Student ${action.name} not found in the system. Try 'show students' to see existing students.` })
      }

      await Student.updateOne(
        { _id: student._id },
        { $set: { attendance: attendance } }
      )
      return res.json({ message: `✅ Attendance marked as ${attendance}% for ${student.name}` })
    }

    // Handle get_timetable action
    if (action.action === "get_timetable") {
      const course = action.course || "CSE"
      const timetable = generateTimetable(course)
      return res.json({ 
        message: `📅 Timetable for ${course}`,
        course: course,
        timetable: timetable 
      })
    }

    // Handle add_material action (admin/teacher only)
    if (action.action === "add_material") {
      const userId = req.user?.id
      const user = userId ? await User.findById(userId) : null
      if (!user || (user.role !== "admin" && user.role !== "teacher")) {
        return res.status(403).json({ error: "❌ Only admins and teachers can add study material." })
      }

      if (!action.title) {
        return res.status(400).json({ error: "Could not extract material title. Use quotes around title: add material \"Chapter1\" to CSE" })
      }

      const material = new StudyMaterial({
        title: action.title,
        description: action.course ? `For ${action.course}` : '',
        course: action.course || '',
        addedBy: userId
      })
      await material.save()
      return res.json({ message: `✅ Material '${action.title}' added successfully${action.course ? ` to ${action.course}` : ''}` })
    }

    // Handle show_materials action
    if (action.action === "show_materials") {
      const filter = action.course ? { course: action.course.toUpperCase() } : {}
      const materials = await StudyMaterial.find(filter).select("title description course createdAt")
      return res.json({ message: `Found ${materials.length} material(s)`, materials })
    }

    // Handle send_notification action (admin/teacher only)
    if (action.action === "send_notification") {
      const userId = req.user?.id
      const user = userId ? await User.findById(userId) : null
      if (!user || (user.role !== "admin" && user.role !== "teacher")) {
        return res.status(403).json({ error: "❌ Only admins and teachers can send notifications." })
      }

      if (!action.message) {
        return res.status(400).json({ error: "Could not extract notification message. Use quotes around the message." })
      }

      if (action.recipient === 'all') {
        // broadcast
        const users = await User.find({})
        const notes = users.map(u => ({ sender: userId, recipient: u._id, message: action.message }))
        await Notification.insertMany(notes)
        return res.json({ message: `✅ Broadcasted message to all users` })
      } else if (action.recipient) {
        const target = await User.findOne({ username: new RegExp(`^${action.recipient}$`, "i") })
        if (!target) {
          return res.status(404).json({ error: `User ${action.recipient} not found` })
        }
        const note = new Notification({ sender: userId, recipient: target._id, message: action.message })
        await note.save()
        return res.json({ message: `✅ Notification sent to ${target.username}` })
      } else {
        return res.status(400).json({ error: "No recipient specified for notification." })
      }
    }

    // Handle show_notifications action
    if (action.action === "show_notifications") {
      const userId = req.user?.id
      if (!userId) {
        return res.status(401).json({ error: "Unauthorized" })
      }
      const notes = await Notification.find({ recipient: userId }).populate('sender', 'username').sort({ createdAt: -1 })
      return res.json({ message: `Found ${notes.length} notification(s)`, notifications: notes })
    }

    // Handle get_analytics action (admin and teacher only)
    if (action.action === "get_analytics") {
      // Check if user is authenticated and has appropriate role
      const userId = req.user?.id
      const user = userId ? await User.findById(userId) : null
      
      if (!user || (user.role !== "admin" && user.role !== "teacher")) {
        return res.status(403).json({ 
          error: "❌ Analytics are only available to admins and teachers."
        })
      }

      const students = await Student.find()
      const report = students.map(s => ({
        name: s.name,
        course: s.course,
        attendance: s.attendance,
        status: s.attendance >= 75 ? "✅ Good" : "⚠️ Low Attendance"
      }))

      const totalStudents = students.length
      const avgAttendance = totalStudents > 0 ? Math.round(students.reduce((sum, s) => sum + s.attendance, 0) / totalStudents) : 0
      const lowAttendanceCount = report.filter(r => r.status.includes("Low")).length

      return res.json({
        message: `📊 Attendance Analytics`,
        statistics: {
          totalStudents,
          avgAttendance,
          lowAttendanceCount
        },
        students: report
      })
    }

    // Handle create_teacher action (admin only)
    if (action.action === "create_teacher") {
      // Check if user is authenticated and is admin
      const userId = req.user?.id
      const user = userId ? await User.findById(userId) : null
      
      if (!user || user.role !== "admin") {
        return res.status(403).json({ 
          error: "❌ Only admins can create teachers. Please use the Admin Dashboard instead."
        })
      }

      if (!action.firstName) {
        return res.status(400).json({ 
          error: "Could not extract teacher name from command",
          hint: "Try: 'create teacher Arun' or 'add teacher John'"
        })
      }

      // Check if teacher already exists
      const existingTeacher = await User.findOne({ 
        username: action.firstName.toLowerCase() 
      })
      if (existingTeacher) {
        return res.json({ 
          message: `Teacher ${action.firstName} already exists in the system` 
        })
      }

      // Auto-generate credentials
      const username = action.firstName.toLowerCase()
      const autoPassword = `Teacher${Math.random().toString(36).substring(7).toUpperCase()}@123`
      const email = `${username}@collegeai.com`

      // Create teacher
      const teacher = new User({
        username,
        email,
        password: autoPassword,
        role: "teacher",
        firstName: action.firstName,
        lastName: "Teacher",
        isActive: true,
        createdBy: userId
      })

      await teacher.save()

      return res.json({
        message: `✅ Teacher ${action.firstName} created successfully`,
        teacherDetails: {
          name: action.firstName,
          username: username,
          email: email,
          temporaryPassword: autoPassword,
          note: "⚠️ Share these credentials with the teacher. They can change the password after first login."
        }
      })
    }

    // Handle add_marks action (teacher and admin only)
    if (action.action === "add_marks") {
      const userId = req.user?.id
      const user = userId ? await User.findById(userId) : null
      
      if (!user || (user.role !== "admin" && user.role !== "teacher")) {
        return res.status(403).json({ 
          error: "❌ Only teachers and admins can add marks. Please use the appropriate dashboard."
        })
      }

      if (!action.name || action.marks === undefined) {
        return res.status(400).json({ 
          error: "Could not extract student name and marks from command",
          hint: "Try: 'Add 85 marks for Hari in Mathematics' or 'Set Priya's marks to 90 in Physics'"
        })
      }

      const student = await Student.findOne({ name: new RegExp(`^${action.name}$`, "i") })
      if (!student) {
        return res.json({ 
          message: `❌ Student ${action.name} not found in the system. Try 'show students' to see existing students.` 
        })
      }

      // Find or create subject mark entry
      const subject = action.subject || "General"
      const existingSubjectIndex = student.subjectMarks.findIndex(
        m => m.subject.toLowerCase() === subject.toLowerCase()
      )

      const grade = calculateGrade(action.marks)

      if (existingSubjectIndex > -1) {
        student.subjectMarks[existingSubjectIndex] = {
          subject,
          marks: action.marks,
          maxMarks: 100,
          grade: grade,
          addedBy: userId,
          addedAt: new Date()
        }
      } else {
        student.subjectMarks.push({
          subject,
          marks: action.marks,
          maxMarks: 100,
          grade: grade,
          addedBy: userId,
          addedAt: new Date()
        })
      }

      await student.save()
      return res.json({ 
        message: `✅ Marks (${action.marks}/100) added for ${action.name} in ${subject}` 
      })
    }

    // Handle show_marks action
    if (action.action === "show_marks") {
      if (!action.name) {
        return res.status(400).json({ 
          error: "Could not extract student name from command",
          hint: "Try: 'Show marks for Hari' or 'View Priya's grades'"
        })
      }

      const student = await Student.findOne({ name: new RegExp(`^${action.name}$`, "i") })
      if (!student) {
        return res.json({ 
          message: `❌ Student ${action.name} not found in the system.` 
        })
      }

      if (!student.subjectMarks || student.subjectMarks.length === 0) {
        return res.json({ 
          message: `No marks found for ${action.name}`,
          student: {
            name: student.name,
            course: student.course
          }
        })
      }

      const marksData = student.subjectMarks.map(m => ({
        subject: m.subject,
        marks: `${m.marks}/${m.maxMarks}`,
        percentage: `${((m.marks / m.maxMarks) * 100).toFixed(1)}%`,
        grade: m.grade
      }))

      return res.json({
        message: `📊 Marks for ${student.name}`,
        student: {
          name: student.name,
          course: student.course,
          totalSubjects: student.subjectMarks.length
        },
        marks: marksData
      })
    }

    res.json({
      message: "❓ Command not understood. Try: 'add student Hari to CSE', 'show students', 'attendance of Hari', 'add 85 marks for Hari in Mathematics', 'get timetable for CSE', 'show analytics', or 'create teacher John'"
    })
  } catch (error) {
    console.error("Error:", error)
    res.status(500).json({ error: "Server error processing command", details: error.message })
  }
}

