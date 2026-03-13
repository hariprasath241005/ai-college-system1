import React, { useState, useEffect } from 'react'
import axios from 'axios'
import { useAuth } from '../context/AuthContext'
import './AddMarks.css'

function AddMarks({ onSuccess }) {
  const [students, setStudents] = useState([])
  const [selectedStudent, setSelectedStudent] = useState('')
  const [marks, setMarks] = useState([])
  const [newSubject, setNewSubject] = useState('')
  const [newMarks, setNewMarks] = useState('')
  const [newMaxMarks, setNewMaxMarks] = useState('100')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(false)
  const [filterCourse, setFilterCourse] = useState('')
  const { token, user } = useAuth()

  // Fetch students
  useEffect(() => {
    const fetchStudents = async () => {
      try {
        const response = await axios.get('http://localhost:5000/api/students', {
          headers: { Authorization: `Bearer ${token}` }
        })
        setStudents(response.data.students || [])
      } catch (err) {
        console.error('Failed to fetch students:', err)
      }
    }
    fetchStudents()
  }, [token])

  // Fetch selected student's marks
  useEffect(() => {
    if (selectedStudent) {
      const student = students.find(s => s._id === selectedStudent)
      if (student && student.subjectMarks) {
        setMarks(student.subjectMarks)
      } else {
        setMarks([])
      }
    }
  }, [selectedStudent, students])

  const filteredStudents = filterCourse
    ? students.filter(s => s.course.toLowerCase() === filterCourse.toLowerCase())
    : students

  const handleAddMark = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')

    if (!newSubject || !newMarks || !selectedStudent) {
      setError('Please fill all fields')
      return
    }

    if (isNaN(newMarks) || newMarks < 0 || newMarks > newMaxMarks) {
      setError(`Marks must be between 0 and ${newMaxMarks}`)
      return
    }

    setLoading(true)

    try {
      const response = await axios.post(
        'http://localhost:5000/api/add-marks',
        {
          studentId: selectedStudent,
          subject: newSubject,
          marks: parseInt(newMarks),
          maxMarks: parseInt(newMaxMarks)
        },
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      )

      setSuccess(`✅ Marks added for ${newSubject}`)
      setNewSubject('')
      setNewMarks('')
      setNewMaxMarks('100')
      
      // Refresh marks
      const student = students.find(s => s._id === selectedStudent)
      if (student) {
        const updatedStudent = await axios.get(
          `http://localhost:5000/api/students/${selectedStudent}`,
          { headers: { Authorization: `Bearer ${token}` } }
        )
        const updatedStudents = students.map(s => 
          s._id === selectedStudent ? updatedStudent.data : s
        )
        setStudents(updatedStudents)
      }

      if (onSuccess) onSuccess()

      setTimeout(() => setSuccess(''), 3000)
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to add marks')
    } finally {
      setLoading(false)
    }
  }

  const handleDeleteMark = async (markIndex) => {
    if (!window.confirm('Delete this mark?')) return

    try {
      await axios.delete(
        `http://localhost:5000/api/marks/${selectedStudent}/${markIndex}`,
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      )

      setSuccess('✅ Mark removed')
      const updatedStudents = students.map(s => {
        if (s._id === selectedStudent) {
          const updated = { ...s }
          updated.subjectMarks = updated.subjectMarks.filter((_, i) => i !== markIndex)
          return updated
        }
        return s
      })
      setStudents(updatedStudents)
      setMarks(marks.filter((_, i) => i !== markIndex))

      setTimeout(() => setSuccess(''), 2000)
    } catch (err) {
      setError('Failed to delete mark')
    }
  }

  const handleEditMark = async (markIndex) => {
    const mark = marks[markIndex]
    const newValue = prompt(`Edit mark for ${mark.subject}:`, mark.marks)
    
    if (newValue === null) return

    if (isNaN(newValue) || newValue < 0 || newValue > (mark.maxMarks || 100)) {
      alert(`Mark must be between 0 and ${mark.maxMarks || 100}`)
      return
    }

    try {
      await axios.put(
        `http://localhost:5000/api/marks/${selectedStudent}/${markIndex}`,
        { marks: parseInt(newValue) },
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      )

      const updatedMarks = [...marks]
      updatedMarks[markIndex].marks = parseInt(newValue)
      setMarks(updatedMarks)
      setSuccess('✅ Mark updated')

      setTimeout(() => setSuccess(''), 2000)
    } catch (err) {
      setError('Failed to update mark')
    }
  }

  const calculateGrade = (marks, maxMarks = 100) => {
    const percentage = (marks / maxMarks) * 100
    if (percentage >= 90) return 'A+'
    if (percentage >= 80) return 'A'
    if (percentage >= 70) return 'B'
    if (percentage >= 60) return 'C'
    if (percentage >= 50) return 'D'
    return 'F'
  }

  const selectedStudentData = students.find(s => s._id === selectedStudent)

  return (
    <div className="add-marks-container">
      <h2>📊 Add/Edit Student Marks</h2>

      <div className="course-filter">
        <label>Filter by Course:</label>
        <select value={filterCourse} onChange={(e) => {
          setFilterCourse(e.target.value)
          setSelectedStudent('')
        }}>
          <option value="">All Courses</option>
          <option value="CSE">CSE</option>
          <option value="ECE">ECE</option>
          <option value="IT">IT</option>
          <option value="MECH">Mechanical</option>
          <option value="CIVIL">Civil</option>
        </select>
      </div>

      <div className="student-selection">
        <label>Select Student:</label>
        <select 
          value={selectedStudent} 
          onChange={(e) => setSelectedStudent(e.target.value)}
        >
          <option value="">-- Choose Student --</option>
          {filteredStudents.map(student => (
            <option key={student._id} value={student._id}>
              {student.name} - {student.course}
            </option>
          ))}
        </select>
      </div>

      {selectedStudent && (
        <>
          <div className="student-info">
            <h3>Selected Student: {selectedStudentData?.name}</h3>
            <p>Course: {selectedStudentData?.course}</p>
          </div>

          <form onSubmit={handleAddMark} className="add-marks-form">
            <div className="form-group">
              <label>Subject Name:</label>
              <input
                type="text"
                value={newSubject}
                onChange={(e) => setNewSubject(e.target.value)}
                placeholder="e.g., Mathematics, Physics, Programming"
                disabled={loading}
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Marks Obtained:</label>
                <input
                  type="number"
                  value={newMarks}
                  onChange={(e) => setNewMarks(e.target.value)}
                  placeholder="0"
                  min="0"
                  disabled={loading}
                />
              </div>

              <div className="form-group">
                <label>Max Marks:</label>
                <input
                  type="number"
                  value={newMaxMarks}
                  onChange={(e) => setNewMaxMarks(e.target.value)}
                  disabled={loading}
                />
              </div>
            </div>

            {error && <div className="error-message">{error}</div>}
            {success && <div className="success-message">{success}</div>}

            <button type="submit" disabled={loading} className="submit-btn">
              {loading ? 'Adding...' : 'Add Marks'}
            </button>
          </form>

          {marks.length > 0 && (
            <div className="marks-list">
              <h4>Subject Marks ({marks.length})</h4>
              <table className="marks-table">
                <thead>
                  <tr>
                    <th>Subject</th>
                    <th>Marks</th>
                    <th>Max Marks</th>
                    <th>Percentage</th>
                    <th>Grade</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {marks.map((mark, idx) => {
                    const percentage = ((mark.marks / (mark.maxMarks || 100)) * 100).toFixed(1)
                    const grade = calculateGrade(mark.marks, mark.maxMarks)
                    return (
                      <tr key={idx}>
                        <td>{mark.subject}</td>
                        <td>{mark.marks}</td>
                        <td>{mark.maxMarks}</td>
                        <td>{percentage}%</td>
                        <td className={`grade grade-${grade.replace('+', 'plus')}`}>{grade}</td>
                        <td className="actions">
                          <button 
                            onClick={() => handleEditMark(idx)} 
                            className="edit-btn"
                            title="Edit marks"
                          >
                            ✏️
                          </button>
                          <button 
                            onClick={() => handleDeleteMark(idx)} 
                            className="delete-btn"
                            title="Delete marks"
                          >
                            🗑️
                          </button>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </div>
  )
}

export default AddMarks
