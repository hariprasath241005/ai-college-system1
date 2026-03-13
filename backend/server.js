const express = require("express")
const mongoose = require("mongoose")
const cors = require("cors")
require("dotenv").config()

const aiRoutes = require("./routes/aiRoutes")
const authRoutes = require("./routes/authRoutes")
const marksRoutes = require("./routes/marksRoutes")
const User = require("./models/User")

const app = express()
const PORT = process.env.PORT || 5000

app.use(cors())
app.use(express.json())

// MongoDB Connection
const MONGO_URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/collegeAI"
mongoose.connect(MONGO_URI)
  .then(() => console.log("MongoDB Connected"))
  .catch(err => console.error("MongoDB Connection Error:", err))

// Routes
app.use("/auth", authRoutes)
app.use("/ai", aiRoutes)
app.use("/api", marksRoutes)

// Health check endpoint
app.get("/", (req, res) => {
  res.json({ message: "College AI System API" })
})

// Initialize test users endpoint
app.get("/init", async (req, res) => {
  try {
    const adminExists = await User.findOne({ username: "admin" })
    if (adminExists) {
      return res.json({ message: "Test users already initialized", success: true })
    }

    // Create Admin
    const admin = new User({
      username: "admin",
      email: "admin@collegeai.com",
      password: "admin123",
      role: "admin",
      firstName: "Admin",
      lastName: "User",
      isActive: true
    })
    await admin.save()

    // Create Teacher
    const teacher = new User({
      username: "teacher1",
      email: "teacher1@collegeai.com",
      password: "pass123",
      role: "teacher",
      firstName: "John",
      lastName: "Teacher",
      assignedDepartments: ["CSE", "ECE"],
      isActive: true
    })
    await teacher.save()

    // Create Student
    const student = new User({
      username: "student1",
      email: "student1@collegeai.com",
      password: "pass123",
      role: "student",
      firstName: "Alice",
      lastName: "Student",
      department: "CSE",
      isActive: true
    })
    await student.save()

    res.json({
      message: "✅ Test users initialized successfully",
      credentials: {
        admin: { username: "admin", password: "admin123" },
        teacher: { username: "teacher1", password: "pass123" },
        student: { username: "student1", password: "pass123" }
      },
      success: true
    })
  } catch (error) {
    console.error("Initialization error:", error)
    res.status(500).json({ error: "Initialization failed", details: error.message })
  }
})

// Error handling middleware
app.use((err, req, res, next) => {
  console.error("Unhandled error:", err)
  res.status(500).json({ error: "Internal server error" })
})

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`)
})