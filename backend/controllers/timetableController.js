exports.generateTimetable = (course) => {
  const timetable = {
    Monday: ["Math", "Physics", "AI"],
    Tuesday: ["AI", "DSA", "English"],
    Wednesday: ["Math", "Lab", "AI"],
    Thursday: ["Physics", "DSA", "Lab"],
    Friday: ["AI", "Math", "Seminar"]
  }
  return timetable
}