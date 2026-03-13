const jwt = require("jsonwebtoken")
const User = require("../models/User")

const JWT_SECRET = process.env.JWT_SECRET || "your_jwt_secret_key_change_in_production"

/**
 * Generate JWT token
 */
const generateToken = (userId) => {
  return jwt.sign({ userId }, JWT_SECRET, { expiresIn: "7d" })
}

/**
 * User Login
 */
exports.login = async (req, res) => {
  try {
    const { username, password } = req.body

    // Validate input
    if (!username || !password) {
      return res.status(400).json({ error: "Username and password are required" })
    }

    // Find user by username
    const user = await User.findOne({ username: username.toLowerCase() })

    if (!user) {
      return res.status(401).json({ error: "Invalid username or password" })
    }

    // Check password
    const isPasswordValid = await user.comparePassword(password)

    if (!isPasswordValid) {
      return res.status(401).json({ error: "Invalid username or password" })
    }

    // Check if user is active
    if (!user.isActive) {
      return res.status(403).json({ error: "Account is inactive. Contact administrator." })
    }

    // Generate token
    const token = generateToken(user._id)

    // Return user info and token
    res.json({
      message: `✅ Welcome ${user.firstName || user.username}!`,
      token,
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        role: user.role,
        firstName: user.firstName,
        lastName: user.lastName,
        department: user.department
      }
    })
  } catch (error) {
    console.error("Login error:", error)
    res.status(500).json({ error: "Server error during login", details: error.message })
  }
}

/**
 * Register Teacher (Admin only)
 */
exports.registerTeacher = async (req, res) => {
  try {
    const adminId = req.user?.id
    const { username, email, password, firstName, lastName, assignedDepartments } = req.body

    // Validate input
    if (!username || !email || !password) {
      return res.status(400).json({ error: "Username, email, and password are required" })
    }

    // Check if user already exists
    const existingUser = await User.findOne({
      $or: [{ username: username.toLowerCase() }, { email: email.toLowerCase() }]
    })

    if (existingUser) {
      return res.status(409).json({ error: "Username or email already exists" })
    }

    // Create new teacher
    const teacher = new User({
      username: username.toLowerCase(),
      email: email.toLowerCase(),
      password,
      role: "teacher",
      firstName: firstName || "",
      lastName: lastName || "",
      assignedDepartments: assignedDepartments || [],
      createdBy: adminId
    })

    await teacher.save()

    res.status(201).json({
      message: `✅ Teacher ${username} created successfully`,
      teacher: {
        id: teacher._id,
        username: teacher.username,
        email: teacher.email,
        role: teacher.role,
        firstName: teacher.firstName,
        lastName: teacher.lastName,
        assignedDepartments: teacher.assignedDepartments
      }
    })
  } catch (error) {
    console.error("Register teacher error:", error)
    res.status(500).json({ error: "Server error creating teacher", details: error.message })
  }
}

/**
 * Register Student (Admin or Teacher)
 */
exports.registerStudent = async (req, res) => {
  try {
    const userId = req.user?.id
    const { username, email, password, firstName, lastName, department } = req.body

    // Validate input
    if (!username || !email || !password || !department) {
      return res.status(400).json({
        error: "Username, email, password, and department are required"
      })
    }

    // Check if user already exists
    const existingUser = await User.findOne({
      $or: [{ username: username.toLowerCase() }, { email: email.toLowerCase() }]
    })

    if (existingUser) {
      return res.status(409).json({ error: "Username or email already exists" })
    }

    // Create new student
    const student = new User({
      username: username.toLowerCase(),
      email: email.toLowerCase(),
      password,
      role: "student",
      firstName: firstName || "",
      lastName: lastName || "",
      department: department.toUpperCase(),
      createdBy: userId
    })

    await student.save()

    res.status(201).json({
      message: `✅ Student ${username} created successfully`,
      student: {
        id: student._id,
        username: student.username,
        email: student.email,
        role: student.role,
        firstName: student.firstName,
        lastName: student.lastName,
        department: student.department
      }
    })
  } catch (error) {
    console.error("Register student error:", error)
    res.status(500).json({ error: "Server error creating student", details: error.message })
  }
}

/**
 * Get current user profile
 */
exports.getCurrentUser = async (req, res) => {
  try {
    const userId = req.user?.id

    if (!userId) {
      return res.status(401).json({ error: "User not authenticated" })
    }

    const user = await User.findById(userId).select("-password")

    if (!user) {
      return res.status(404).json({ error: "User not found" })
    }

    res.json({
      user: user.toJSON()
    })
  } catch (error) {
    console.error("Get current user error:", error)
    res.status(500).json({ error: "Server error fetching user", details: error.message })
  }
}

/**
 * Change password
 */
exports.changePassword = async (req, res) => {
  try {
    const userId = req.user?.id
    const { oldPassword, newPassword } = req.body

    if (!oldPassword || !newPassword) {
      return res.status(400).json({
        error: "Old password and new password are required"
      })
    }

    const user = await User.findById(userId)

    if (!user) {
      return res.status(404).json({ error: "User not found" })
    }

    // Verify old password
    const isPasswordValid = await user.comparePassword(oldPassword)

    if (!isPasswordValid) {
      return res.status(401).json({ error: "Current password is incorrect" })
    }

    // Update password
    user.password = newPassword
    await user.save()

    res.json({
      message: "✅ Password changed successfully"
    })
  } catch (error) {
    console.error("Change password error:", error)
    res.status(500).json({
      error: "Server error changing password",
      details: error.message
    })
  }
}

/**
 * List all users (Admin only) - useful for management
 */
exports.listUsers = async (req, res) => {
  try {
    const role = req.query.role
    let query = {}

    if (role) {
      query.role = role
    }

    const users = await User.find(query).select("-password")

    res.json({
      message: `Found ${users.length} user(s)`,
      total: users.length,
      users: users.map(u => u.toJSON())
    })
  } catch (error) {
    console.error("List users error:", error)
    res.status(500).json({ error: "Server error fetching users", details: error.message })
  }
}

/**
 * Deactivate user (Admin only)
 */
exports.deactivateUser = async (req, res) => {
  try {
    const { userId } = req.params

    const user = await User.findByIdAndUpdate(
      userId,
      { isActive: false },
      { new: true }
    ).select("-password")

    if (!user) {
      return res.status(404).json({ error: "User not found" })
    }

    res.json({
      message: `✅ User ${user.username} deactivated`,
      user: user.toJSON()
    })
  } catch (error) {
    console.error("Deactivate user error:", error)
    res.status(500).json({
      error: "Server error deactivating user",
      details: error.message
    })
  }
}
