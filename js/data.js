// Student Management System - Persistent browser storage helpers
// Starts completely empty with zero sample or placeholder records.

const STORAGE_KEY = "student_management_system_records_v2";

function loadStudents() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return [];
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    console.warn("Could not read localStorage:", err);
    return [];
  }
}

function saveStudents(students) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(students));
  } catch (err) {
    console.warn("Could not save to localStorage:", err);
  }
}

function clearAllStudents() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (err) {
    console.warn("Could not clear localStorage:", err);
  }
  return [];
}
