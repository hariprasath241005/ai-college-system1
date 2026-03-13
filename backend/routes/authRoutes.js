const express = require("express")
const {
  login,
  registerTeacher,
  registerStudent,
  getCurrentUser,
  changePassword,
  listUsers,
  deactivateUser
} = require("../controllers/authController")
const { authMiddleware, roleMiddleware } = require("../middleware/authMiddleware")

const router = express.Router()

/**
 * Public routes
 */
// Login route
router.post("/login", login)

/**
 * Protected routes (requires authentication)
 */
// Get current user profile
router.get("/me", authMiddleware, getCurrentUser)

// Change password
router.post("/change-password", authMiddleware, changePassword)

/**
 * Admin routes (requires admin role)
 */
// Create teacher (admin only)
router.post("/register-teacher", authMiddleware, roleMiddleware(["admin"]), registerTeacher)

// Create student (admin or teacher)
router.post("/register-student", authMiddleware, roleMiddleware(["admin", "teacher"]), registerStudent)

// List all users (admin only)
router.get("/users", authMiddleware, roleMiddleware(["admin"]), listUsers)

// Deactivate user (admin only)
router.delete("/users/:userId", authMiddleware, roleMiddleware(["admin"]), deactivateUser)

module.exports = router
