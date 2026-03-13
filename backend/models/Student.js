const mongoose = require("mongoose")

const studentSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  course: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    lowercase: true,
    sparse: true
  },
  attendance: {
    type: Number,
    default: 0,
    min: 0,
    max: 100
  },
  marks: {
    type: Number,
    default: 0,
    min: 0
  },
  subjectMarks: [
    {
      subject: String,
      marks: { type: Number, min: 0, max: 100 },
      maxMarks: { type: Number, default: 100 },
      grade: String,
      addedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
      addedAt: { type: Date, default: Date.now }
    }
  ],
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
})

studentSchema.pre("save", function(next) {
  this.updatedAt = Date.now()
  next()
})

module.exports = mongoose.model("Student", studentSchema)