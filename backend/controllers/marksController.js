const Student = require("../models/Student")
const User = require("../models/User")

// Get all students
exports.getStudents = async (req, res) => {
  try {
    const students = await Student.find()
      .populate('subjectMarks.addedBy', 'firstName lastName')
    
    res.json({ 
      success: true,
      students: students,
      count: students.length
    })
  } catch (error) {
    console.error("Error fetching students:", error)
    res.status(500).json({ error: "Failed to fetch students" })
  }
}

// Get single student
exports.getStudentById = async (req, res) => {
  try {
    const student = await Student.findById(req.params.studentId)
      .populate('subjectMarks.addedBy', 'firstName lastName')
    
    if (!student) {
      return res.status(404).json({ error: "Student not found" })
    }

    res.json(student)
  } catch (error) {
    console.error("Error fetching student:", error)
    res.status(500).json({ error: "Failed to fetch student" })
  }
}

// Add marks to student
exports.addMarks = async (req, res) => {
  try {
    const { studentId, subject, marks, maxMarks } = req.body
    const userId = req.user.id

    // Validate input
    if (!studentId || !subject || marks === undefined) {
      return res.status(400).json({ 
        error: "Missing required fields: studentId, subject, marks" 
      })
    }

    if (marks < 0 || marks > (maxMarks || 100)) {
      return res.status(400).json({ 
        error: `Marks must be between 0 and ${maxMarks || 100}` 
      })
    }

    // Check if user is teacher or admin
    const user = await User.findById(userId)
    if (!user || (user.role !== 'teacher' && user.role !== 'admin')) {
      return res.status(403).json({ 
        error: "Only teachers and admins can add marks" 
      })
    }

    // Find student
    const student = await Student.findById(studentId)
    if (!student) {
      return res.status(404).json({ error: "Student not found" })
    }

    // Check if subject already exists
    const existingSubjectIndex = student.subjectMarks.findIndex(
      m => m.subject.toLowerCase() === subject.toLowerCase()
    )

    if (existingSubjectIndex > -1) {
      // Update existing subject
      student.subjectMarks[existingSubjectIndex] = {
        subject,
        marks,
        maxMarks: maxMarks || 100,
        grade: calculateGrade(marks, maxMarks),
        addedBy: userId,
        addedAt: new Date()
      }
      await student.save()
      return res.json({ 
        success: true,
        message: `✅ Marks updated for ${subject}`,
        student: student
      })
    }

    // Add new subject marks
    student.subjectMarks.push({
      subject,
      marks,
      maxMarks: maxMarks || 100,
      grade: calculateGrade(marks, maxMarks),
      addedBy: userId,
      addedAt: new Date()
    })

    await student.save()

    // Populate the added marks
    await student.populate('subjectMarks.addedBy', 'firstName lastName')

    res.json({ 
      success: true,
      message: `✅ Marks added for ${subject}`,
      student: student
    })
  } catch (error) {
    console.error("Error adding marks:", error)
    res.status(500).json({ error: "Failed to add marks" })
  }
}

// Update marks for a subject
exports.updateMarks = async (req, res) => {
  try {
    const { studentId, markIndex } = req.params
    const { marks } = req.body
    const userId = req.user.id

    // Check if user is teacher or admin
    const user = await User.findById(userId)
    if (!user || (user.role !== 'teacher' && user.role !== 'admin')) {
      return res.status(403).json({ 
        error: "Only teachers and admins can update marks" 
      })
    }

    const student = await Student.findById(studentId)
    if (!student) {
      return res.status(404).json({ error: "Student not found" })
    }

    const index = parseInt(markIndex)
    if (index < 0 || index >= student.subjectMarks.length) {
      return res.status(404).json({ error: "Subject marks not found" })
    }

    const mark = student.subjectMarks[index]
    if (marks < 0 || marks > (mark.maxMarks || 100)) {
      return res.status(400).json({ 
        error: `Marks must be between 0 and ${mark.maxMarks || 100}` 
      })
    }

    // Update the mark
    mark.marks = marks
    mark.grade = calculateGrade(marks, mark.maxMarks)
    mark.addedBy = userId
    mark.addedAt = new Date()

    await student.save()
    await student.populate('subjectMarks.addedBy', 'firstName lastName')

    res.json({ 
      success: true,
      message: `✅ Marks updated for ${mark.subject}`,
      student: student
    })
  } catch (error) {
    console.error("Error updating marks:", error)
    res.status(500).json({ error: "Failed to update marks" })
  }
}

// Delete marks for a subject
exports.deleteMarks = async (req, res) => {
  try {
    const { studentId, markIndex } = req.params
    const userId = req.user.id

    // Check if user is admin
    const user = await User.findById(userId)
    if (!user || user.role !== 'admin') {
      return res.status(403).json({ 
        error: "Only admins can delete marks" 
      })
    }

    const student = await Student.findById(studentId)
    if (!student) {
      return res.status(404).json({ error: "Student not found" })
    }

    const index = parseInt(markIndex)
    if (index < 0 || index >= student.subjectMarks.length) {
      return res.status(404).json({ error: "Subject marks not found" })
    }

    const deletedSubject = student.subjectMarks[index].subject
    student.subjectMarks.splice(index, 1)

    await student.save()
    await student.populate('subjectMarks.addedBy', 'firstName lastName')

    res.json({ 
      success: true,
      message: `✅ Marks deleted for ${deletedSubject}`,
      student: student
    })
  } catch (error) {
    console.error("Error deleting marks:", error)
    res.status(500).json({ error: "Failed to delete marks" })
  }
}

// Add student via AI command
exports.addStudentViaAI = async (req, res) => {
  try {
    const { name, course } = req.body
    const userId = req.user.id

    if (!name || !course) {
      return res.status(400).json({ 
        error: "Missing required fields: name, course" 
      })
    }

    // Check if student already exists
    const existingStudent = await Student.findOne({ 
      name: new RegExp(`^${name}$`, "i") 
    })

    if (existingStudent) {
      return res.json({ 
        success: false,
        message: `✓ Student ${name} already exists` 
      })
    }

    // Create new student
    const student = new Student({
      name,
      course: course.toUpperCase(),
      attendance: 0,
      marks: 0,
      subjectMarks: []
    })

    await student.save()

    res.json({ 
      success: true,
      message: `✅ Student ${name} added successfully to ${course}`,
      student: student
    })
  } catch (error) {
    console.error("Error adding student via AI:", error)
    res.status(500).json({ error: "Failed to add student" })
  }
}

// Helper function to calculate grade
function calculateGrade(marks, maxMarks = 100) {
  const percentage = (marks / maxMarks) * 100
  if (percentage >= 90) return 'A+'
  if (percentage >= 80) return 'A'
  if (percentage >= 70) return 'B'
  if (percentage >= 60) return 'C'
  if (percentage >= 50) return 'D'
  return 'F'
}
