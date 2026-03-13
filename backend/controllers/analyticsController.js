const Student = require("../models/Student")

exports.attendanceAnalytics = async(req, res) => {
  try {
    const students = await Student.find()

    const report = students.map(s => ({
      id: s._id,
      name: s.name,
      course: s.course,
      attendance: s.attendance,
      status: s.attendance >= 75 ? "Good" : "Low Attendance",
      marks: s.marks
    }))

    // Calculate statistics
    const totalStudents = students.length
    const avgAttendance = totalStudents > 0 ? Math.round(students.reduce((sum, s) => sum + s.attendance, 0) / totalStudents) : 0
    const lowAttendanceCount = report.filter(r => r.status === "Low Attendance").length

    res.json({
      students: report,
      statistics: {
        totalStudents,
        avgAttendance,
        lowAttendanceCount
      }
    })
  } catch (error) {
    console.error("Analytics error:", error)
    res.status(500).json({ error: "Failed to generate analytics" })
  }
}