const express = require("express")
const {
  addMarks,
  getStudentMarks,
  updateMarks,
  deleteMarks,
  getStudents,
  getStudentById,
  addStudentViaAI
} = require("../controllers/marksController")
const { authMiddleware, roleMiddleware } = require("../middleware/authMiddleware")

const router = express.Router()

// Protected routes - require authentication
router.use(authMiddleware)

// Get all students
router.get("/students", getStudents)

// Get single student
router.get("/students/:studentId", getStudentById)

// Add marks to student (teacher and admin only)
router.post("/add-marks", roleMiddleware(["teacher", "admin"]), addMarks)

// Update marks (teacher and admin only)
router.put("/marks/:studentId/:markIndex", roleMiddleware(["teacher", "admin"]), updateMarks)

// Delete marks (admin only)
router.delete("/marks/:studentId/:markIndex", roleMiddleware(["admin"]), deleteMarks)

// Add student via AI command
router.post("/add-student-ai", roleMiddleware(["teacher", "admin"]), addStudentViaAI)

module.exports = router
