const nodemailer = require("nodemailer")
require("dotenv").config()

exports.sendParentEmail = async(email, name) => {
  try {
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASSWORD
      }
    })

    const mailOptions = {
      from: process.env.EMAIL_FROM,
      to: email,
      subject: "Attendance Alert",
      text: `Dear Parent,\n\nYour child ${name} has low attendance. Please ensure regular attendance.\n\nBest regards,\nCollege Management"`
    }

    await transporter.sendMail(mailOptions)
    console.log(`Email sent to ${email}`)
  } catch (error) {
    console.error("Email sending failed:", error)
    throw error
  }
}