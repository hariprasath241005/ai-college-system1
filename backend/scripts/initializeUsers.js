/**
 * Initialize default users for testing
 * Run this once to setup test accounts
 */
const mongoose = require("mongoose")
const User = require("./models/User")
require("dotenv").config()

const initializeUsers = async () => {
  try {
    const MONGO_URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/collegeAI"
    await mongoose.connect(MONGO_URI)
    console.log("MongoDB Connected for initialization")

    // Check if users already exist
    const adminExists = await User.findOne({ username: "admin" })
    const teacherExists = await User.findOne({ username: "teacher1" })
    const studentExists = await User.findOne({ username: "student1" })

    if (adminExists && teacherExists && studentExists) {
      console.log("✅ Test users already exist. Skipping initialization.")
      await mongoose.disconnect()
      return
    }

    // Create Admin
    if (!adminExists) {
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
      console.log("✅ Admin user created: admin / admin123")
    }

    // Create Teacher
    if (!teacherExists) {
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
      console.log("✅ Teacher user created: teacher1 / pass123")
    }

    // Create Student
    if (!studentExists) {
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
      console.log("✅ Student user created: student1 / pass123")
    }

    console.log("\n✅ Initialization complete!")
    console.log("You can now login with these credentials:")
    console.log("  Admin: admin / admin123")
    console.log("  Teacher: teacher1 / pass123")
    console.log("  Student: student1 / pass123")

    await mongoose.disconnect()
  } catch (error) {
    console.error("Initialization error:", error)
    process.exit(1)
  }
}

// Run initialization if this file is executed directly
if (require.main === module) {
  initializeUsers()
}

module.exports = initializeUsers
