// Sample student data, historical training records, and localStorage helpers

const STORAGE_KEY = "ai_student_mgmt_students_v1";

// Historical labeled examples used to train the Linear Regression model.
// Each row has [attendance, assignment, quiz, midterm, studyHours] -> finalScore
const TRAINING_DATA = [
  { attendance: 96, assignment: 94, quiz: 90, midterm: 92, studyHours: 18, finalScore: 93 },
  { attendance: 92, assignment: 88, quiz: 85, midterm: 87, studyHours: 15, finalScore: 88 },
  { attendance: 88, assignment: 82, quiz: 80, midterm: 84, studyHours: 14, finalScore: 83 },
  { attendance: 85, assignment: 79, quiz: 74, midterm: 78, studyHours: 12, finalScore: 79 },
  { attendance: 80, assignment: 74, quiz: 70, midterm: 72, studyHours: 10, finalScore: 73 },
  { attendance: 75, assignment: 68, quiz: 66, midterm: 65, studyHours: 8, finalScore: 67 },
  { attendance: 70, assignment: 62, quiz: 60, midterm: 58, studyHours: 7, finalScore: 61 },
  { attendance: 64, assignment: 55, quiz: 52, midterm: 54, studyHours: 5, finalScore: 54 },
  { attendance: 55, assignment: 48, quiz: 45, midterm: 46, studyHours: 4, finalScore: 46 },
  { attendance: 45, assignment: 38, quiz: 40, midterm: 36, studyHours: 2, finalScore: 37 },
  { attendance: 98, assignment: 90, quiz: 95, midterm: 89, studyHours: 20, finalScore: 94 },
  { attendance: 60, assignment: 72, quiz: 68, midterm: 62, studyHours: 9, finalScore: 65 },
  { attendance: 90, assignment: 70, quiz: 64, midterm: 71, studyHours: 11, finalScore: 73 },
  { attendance: 50, assignment: 52, quiz: 48, midterm: 42, studyHours: 3, finalScore: 45 },
  { attendance: 82, assignment: 86, quiz: 78, midterm: 80, studyHours: 13, finalScore: 81 },
  { attendance: 72, assignment: 58, quiz: 62, midterm: 60, studyHours: 6, finalScore: 60 }
];

// Default sample students loaded on first visit
const DEFAULT_STUDENTS = [
  {
    id: "stu-1",
    rollNo: "AI-2026-001",
    name: "Ayesha Khan",
    semester: "5th - A",
    attendance: 95,
    assignment: 92,
    quiz: 89,
    midterm: 91,
    studyHours: 17
  },
  {
    id: "stu-2",
    rollNo: "AI-2026-002",
    name: "Hamza Ali",
    semester: "5th - A",
    attendance: 84,
    assignment: 78,
    quiz: 75,
    midterm: 79,
    studyHours: 11
  },
  {
    id: "stu-3",
    rollNo: "AI-2026-003",
    name: "Fatima Noor",
    semester: "5th - A",
    attendance: 91,
    assignment: 88,
    quiz: 84,
    midterm: 86,
    studyHours: 15
  },
  {
    id: "stu-4",
    rollNo: "AI-2026-004",
    name: "Bilal Ahmed",
    semester: "5th - B",
    attendance: 58,
    assignment: 52,
    quiz: 49,
    midterm: 46,
    studyHours: 4
  },
  {
    id: "stu-5",
    rollNo: "AI-2026-005",
    name: "Sara Malik",
    semester: "5th - B",
    attendance: 76,
    assignment: 71,
    quiz: 64,
    midterm: 68,
    studyHours: 8
  },
  {
    id: "stu-6",
    rollNo: "AI-2026-006",
    name: "Usman Tariq",
    semester: "5th - B",
    attendance: 48,
    assignment: 44,
    quiz: 40,
    midterm: 42,
    studyHours: 3
  },
  {
    id: "stu-7",
    rollNo: "AI-2026-007",
    name: "Zainab Raza",
    semester: "5th - A",
    attendance: 88,
    assignment: 83,
    quiz: 79,
    midterm: 82,
    studyHours: 13
  },
  {
    id: "stu-8",
    rollNo: "AI-2026-008",
    name: "Hassan Iqbal",
    semester: "5th - B",
    attendance: 69,
    assignment: 63,
    quiz: 59,
    midterm: 57,
    studyHours: 6
  }
];

function cloneDefaultStudents() {
  return DEFAULT_STUDENTS.map((student) => ({ ...student }));
}

function loadStudents() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const defaults = cloneDefaultStudents();
      saveStudents(defaults);
      return defaults;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : cloneDefaultStudents();
  } catch (err) {
    console.warn("Could not read localStorage, using defaults:", err);
    return cloneDefaultStudents();
  }
}

function saveStudents(students) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(students));
  } catch (err) {
    console.warn("Could not save to localStorage:", err);
  }
}

function resetStudentsToDefault() {
  const defaults = cloneDefaultStudents();
  saveStudents(defaults);
  return defaults;
}
