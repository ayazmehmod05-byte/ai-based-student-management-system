// Student Management System - Client-side browser storage helpers
// Zero sample data. No backend database yet — accounts & records persist locally in the browser.

const STORAGE_KEYS = {
  students: "sms_students_v4",
  accounts: "sms_accounts_v4",
  session: "sms_session_v4",
  selfMarks: "sms_student_self_marks_v1"
};

function readJson(storage, key, fallback) {
  try {
    const raw = storage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed === null || parsed === undefined ? fallback : parsed;
  } catch (err) {
    console.warn(`Could not read key "${key}":`, err);
    return fallback;
  }
}

function writeJson(storage, key, value) {
  try {
    storage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.warn(`Could not save key "${key}":`, err);
  }
}

// --- Official Teacher Student Records ---
function loadStudents() {
  const data = readJson(localStorage, STORAGE_KEYS.students, []);
  return Array.isArray(data) ? data : [];
}

function saveStudents(students) {
  writeJson(localStorage, STORAGE_KEYS.students, students);
}

// --- Student Self-Checked Subject Marks (separate from official teacher records) ---
// Stored as a map: { [rollNoLower]: [ { id, subjectName, attendance, assignment, quiz, midterm, studyHours, actualFinal } ] }
function loadAllSelfMarks() {
  const data = readJson(localStorage, STORAGE_KEYS.selfMarks, {});
  return data && typeof data === "object" && !Array.isArray(data) ? data : {};
}

function loadSelfMarks(ownerKey) {
  if (!ownerKey) return [];
  const all = loadAllSelfMarks();
  const list = all[ownerKey.toLowerCase()];
  return Array.isArray(list) ? list : [];
}

function saveSelfMarks(ownerKey, entries) {
  if (!ownerKey) return;
  const all = loadAllSelfMarks();
  all[ownerKey.toLowerCase()] = entries;
  writeJson(localStorage, STORAGE_KEYS.selfMarks, all);
}

// --- Local Accounts (UI preview only — no external database) ---
// Student account: { name, rollNo, semester, passwordHash }
// Teacher account: { name, subject, passwordHash }
function loadAccounts() {
  const data = readJson(localStorage, STORAGE_KEYS.accounts, {
    students: [],
    teachers: []
  });
  return {
    students: Array.isArray(data.students) ? data.students : [],
    teachers: Array.isArray(data.teachers) ? data.teachers : []
  };
}

function saveAccounts(accounts) {
  writeJson(localStorage, STORAGE_KEYS.accounts, accounts);
}

// Lightweight non-cryptographic hash solely for local browser UI demo separation
function simpleLocalHash(text) {
  let hash = 5381;
  for (let i = 0; i < text.length; i++) {
    hash = ((hash << 5) + hash + text.charCodeAt(i)) >>> 0;
  }
  return hash.toString(16);
}

// --- Active Session (per browser tab) ---
function loadSession() {
  return readJson(sessionStorage, STORAGE_KEYS.session, null);
}

function saveSession(session) {
  writeJson(sessionStorage, STORAGE_KEYS.session, session);
}

function clearSession() {
  try {
    sessionStorage.removeItem(STORAGE_KEYS.session);
  } catch (err) {
    console.warn("Could not clear session:", err);
  }
}
