// Controller for Student Management System
// Includes Role Portal, Local Login/Signup + Take a Demo, Teacher Dashboard, Student Dashboard, and Subjects/Teachers

document.addEventListener("DOMContentLoaded", () => {
  // Persisted client-side state (zero sample data, no backend database yet)
  let students = loadStudents();
  let subjects = loadSubjects();
  let accounts = loadAccounts();
  let activeSession = loadSession();

  let selectedRole = "student";
  let authMode = "login";
  let currentModel = null;
  let enrichedStudents = [];
  let clusterGroups = {};
  let editingStudentId = null;
  let editingSubjectId = null;
  let teacherChatInitialized = false;
  let studentChatInitialized = false;
  let toastTimer = null;

  // --- Views ---
  const rolePortalView = document.getElementById("rolePortalView");
  const authView = document.getElementById("authView");
  const teacherView = document.getElementById("teacherView");
  const studentView = document.getElementById("studentView");

  // --- Role Portal & Auth DOM ---
  const selectStudentRoleBtn = document.getElementById("selectStudentRoleBtn");
  const selectTeacherRoleBtn = document.getElementById("selectTeacherRoleBtn");
  const backToRolesBtn = document.getElementById("backToRolesBtn");

  const authRoleBadge = document.getElementById("authRoleBadge");
  const authHeading = document.getElementById("authHeading");
  const authSubheading = document.getElementById("authSubheading");
  const authTabLogin = document.getElementById("authTabLogin");
  const authTabSignup = document.getElementById("authTabSignup");

  const loginForm = document.getElementById("loginForm");
  const loginIdLabel = document.getElementById("loginIdLabel");
  const loginIdentifier = document.getElementById("loginIdentifier");
  const loginPassword = document.getElementById("loginPassword");
  const loginError = document.getElementById("loginError");

  const signupForm = document.getElementById("signupForm");
  const signupName = document.getElementById("signupName");
  const signupIdLabel = document.getElementById("signupIdLabel");
  const signupIdentifier = document.getElementById("signupIdentifier");
  const signupExtraLabel = document.getElementById("signupExtraLabel");
  const signupExtra = document.getElementById("signupExtra");
  const signupPassword = document.getElementById("signupPassword");
  const signupError = document.getElementById("signupError");

  const takeDemoBtn = document.getElementById("takeDemoBtn");

  // --- Teacher Header & Tabs ---
  const teacherDemoBadge = document.getElementById("teacherDemoBadge");
  const teacherWelcomeText = document.getElementById("teacherWelcomeText");
  const teacherLogoutBtn = document.getElementById("teacherLogoutBtn");
  const exportCsvBtn = document.getElementById("exportCsvBtn");
  const teacherTabBtns = document.querySelectorAll("[data-teacher-tab]");
  const teacherTabs = {
    roster: document.getElementById("teacherRosterTab"),
    subjects: document.getElementById("teacherSubjectsTab"),
    analytics: document.getElementById("teacherAnalyticsTab"),
    assistant: document.getElementById("teacherAssistantTab")
  };

  // --- Teacher Stats ---
  const statTotal = document.getElementById("statTotal");
  const statSubjects = document.getElementById("statSubjects");
  const statAvgScore = document.getElementById("statAvgScore");
  const statAvgNote = document.getElementById("statAvgNote");
  const statAvgAttendance = document.getElementById("statAvgAttendance");
  const statAtRisk = document.getElementById("statAtRisk");

  // --- Teacher Student Form ---
  const studentForm = document.getElementById("studentForm");
  const formHeading = document.getElementById("formHeading");
  const studentIdInput = document.getElementById("studentId");
  const studentNameInput = document.getElementById("studentName");
  const rollNoInput = document.getElementById("rollNo");
  const semesterInput = document.getElementById("semester");
  const studentSubjectSelect = document.getElementById("studentSubject");
  const studyHoursInput = document.getElementById("studyHours");
  const attendanceInput = document.getElementById("attendance");
  const assignmentInput = document.getElementById("assignment");
  const quizInput = document.getElementById("quiz");
  const midtermInput = document.getElementById("midterm");
  const actualFinalInput = document.getElementById("actualFinal");
  const previewScore = document.getElementById("previewScore");
  const previewGrade = document.getElementById("previewGrade");
  const previewRisk = document.getElementById("previewRisk");
  const formError = document.getElementById("formError");
  const saveBtn = document.getElementById("saveBtn");
  const cancelEditBtn = document.getElementById("cancelEditBtn");

  const searchInput = document.getElementById("searchInput");
  const riskFilter = document.getElementById("riskFilter");
  const studentTableBody = document.getElementById("studentTableBody");
  const emptyState = document.getElementById("emptyState");
  const emptyTitle = document.getElementById("emptyTitle");
  const emptyDesc = document.getElementById("emptyDesc");

  // --- Teacher Subjects Form & Table ---
  const subjectForm = document.getElementById("subjectForm");
  const subjectFormHeading = document.getElementById("subjectFormHeading");
  const subjectIdInput = document.getElementById("subjectId");
  const subjectNameInput = document.getElementById("subjectName");
  const subjectCodeInput = document.getElementById("subjectCode");
  const subjectCreditsInput = document.getElementById("subjectCredits");
  const subjectTeacherInput = document.getElementById("subjectTeacher");
  const subjectError = document.getElementById("subjectError");
  const saveSubjectBtn = document.getElementById("saveSubjectBtn");
  const cancelSubjectEditBtn = document.getElementById("cancelSubjectEditBtn");
  const subjectCountPill = document.getElementById("subjectCountPill");
  const subjectsTableBody = document.getElementById("subjectsTableBody");
  const subjectsEmptyState = document.getElementById("subjectsEmptyState");

  // --- Teacher Analytics & Simulator ---
  const clusterContainer = document.getElementById("clusterContainer");
  const modelStatusTag = document.getElementById("modelStatusTag");
  const modelWeightsText = document.getElementById("modelWeightsText");
  const simModePill = document.getElementById("simModePill");
  const simAttendance = document.getElementById("simAttendance");
  const simAssignment = document.getElementById("simAssignment");
  const simQuiz = document.getElementById("simQuiz");
  const simMidterm = document.getElementById("simMidterm");
  const simHours = document.getElementById("simHours");
  const simAttendanceVal = document.getElementById("simAttendanceVal");
  const simAssignmentVal = document.getElementById("simAssignmentVal");
  const simQuizVal = document.getElementById("simQuizVal");
  const simMidtermVal = document.getElementById("simMidtermVal");
  const simHoursVal = document.getElementById("simHoursVal");
  const simScore = document.getElementById("simScore");
  const simGrade = document.getElementById("simGrade");
  const simRisk = document.getElementById("simRisk");
  const simTip = document.getElementById("simTip");

  // --- Teacher Assistant ---
  const chatLog = document.getElementById("chatLog");
  const chatForm = document.getElementById("chatForm");
  const chatInput = document.getElementById("chatInput");
  const teacherChipBtns = document.querySelectorAll("[data-query]:not(.stu-chip-btn)");

  // --- Student Header & Tabs ---
  const studentDemoBadge = document.getElementById("studentDemoBadge");
  const studentWelcomeName = document.getElementById("studentWelcomeName");
  const studentWelcomeMeta = document.getElementById("studentWelcomeMeta");
  const studentLogoutBtn = document.getElementById("studentLogoutBtn");
  const studentTabBtns = document.querySelectorAll("[data-student-tab]");
  const studentTabs = {
    overview: document.getElementById("studentOverviewTab"),
    subjects: document.getElementById("studentSubjectsTab"),
    calculator: document.getElementById("studentCalculatorTab"),
    assistant: document.getElementById("studentAssistantTab")
  };

  // --- Student Overview, Subjects, Calculator, Assistant ---
  const stuStatScore = document.getElementById("stuStatScore");
  const stuStatScoreNote = document.getElementById("stuStatScoreNote");
  const stuStatGrade = document.getElementById("stuStatGrade");
  const stuStatAttendance = document.getElementById("stuStatAttendance");
  const stuStatRisk = document.getElementById("stuStatRisk");
  const studentNoRecordNotice = document.getElementById("studentNoRecordNotice");
  const studentDetailGrid = document.getElementById("studentDetailGrid");
  const stuBars = document.getElementById("stuBars");
  const stuReasons = document.getElementById("stuReasons");
  const stuTips = document.getElementById("stuTips");

  const stuSubjectsCount = document.getElementById("stuSubjectsCount");
  const stuSubjectsGrid = document.getElementById("stuSubjectsGrid");
  const stuSubjectsEmpty = document.getElementById("stuSubjectsEmpty");

  const stuSimAtt = document.getElementById("stuSimAtt");
  const stuSimAssign = document.getElementById("stuSimAssign");
  const stuSimQuiz = document.getElementById("stuSimQuiz");
  const stuSimMid = document.getElementById("stuSimMid");
  const stuSimHours = document.getElementById("stuSimHours");
  const stuSimAttVal = document.getElementById("stuSimAttVal");
  const stuSimAssignVal = document.getElementById("stuSimAssignVal");
  const stuSimQuizVal = document.getElementById("stuSimQuizVal");
  const stuSimMidVal = document.getElementById("stuSimMidVal");
  const stuSimHoursVal = document.getElementById("stuSimHoursVal");
  const stuSimScore = document.getElementById("stuSimScore");
  const stuSimGrade = document.getElementById("stuSimGrade");
  const stuSimRisk = document.getElementById("stuSimRisk");
  const stuSimTip = document.getElementById("stuSimTip");

  const stuChatLog = document.getElementById("stuChatLog");
  const stuChatForm = document.getElementById("stuChatForm");
  const stuChatInput = document.getElementById("stuChatInput");
  const stuChipBtns = document.querySelectorAll(".stu-chip-btn");

  // --- Modal & Toast ---
  const insightModal = document.getElementById("insightModal");
  const closeModalBtn = document.getElementById("closeModalBtn");
  const modalTitle = document.getElementById("modalTitle");
  const modalSubtitle = document.getElementById("modalSubtitle");
  const modalScoreLabel = document.getElementById("modalScoreLabel");
  const modalScore = document.getElementById("modalScore");
  const modalGrade = document.getElementById("modalGrade");
  const modalCluster = document.getElementById("modalCluster");
  const modalRisk = document.getElementById("modalRisk");
  const modalActualRow = document.getElementById("modalActualRow");
  const modalBars = document.getElementById("modalBars");
  const modalReasons = document.getElementById("modalReasons");
  const modalTips = document.getElementById("modalTips");
  const toast = document.getElementById("toast");

  // =========================================================
  // UTILITIES
  // =========================================================
  function showToast(message) {
    toast.textContent = message;
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.hidden = true;
    }, 2900);
  }

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function riskBadgeClass(riskLevel) {
    if (riskLevel === "High Risk") return "badge badge-high";
    if (riskLevel === "Medium Risk") return "badge badge-medium";
    return "badge badge-low";
  }

  function showError(el, msg) {
    el.textContent = msg;
    el.hidden = false;
  }

  function clearError(el) {
    el.textContent = "";
    el.hidden = true;
  }

  function getSubjectById(subjectId) {
    if (!subjectId) return null;
    return subjects.find((s) => s.id === subjectId) || null;
  }

  function formatSubjectLabel(subjectId) {
    const sub = getSubjectById(subjectId);
    if (!sub) return "";
    return `${sub.name}${sub.teacherName ? ` (${sub.teacherName})` : ""}`;
  }

  function showOnlyView(viewName) {
    rolePortalView.hidden = viewName !== "portal";
    authView.hidden = viewName !== "auth";
    teacherView.hidden = viewName !== "teacher";
    studentView.hidden = viewName !== "student";
  }

  function appendChatMessage(container, sender, text) {
    const bubble = document.createElement("div");
    bubble.className = `chat-msg ${sender}`;
    bubble.textContent = text;
    container.appendChild(bubble);
    container.scrollTop = container.scrollHeight;
  }

  function renderBars(container, student) {
    const metrics = [
      { label: "Attendance", value: student.attendance },
      { label: "Assignments", value: student.assignment },
      { label: "Quizzes", value: student.quiz },
      { label: "Midterm", value: student.midterm }
    ];
    container.innerHTML = metrics
      .map(
        (m) => `
        <div class="bar-row">
          <span>${escapeHtml(m.label)}</span>
          <div class="bar-track"><div class="bar-fill" style="width:${m.value}%"></div></div>
          <strong>${m.value}%</strong>
        </div>`
      )
      .join("");
  }

  // =========================================================
  // ROLE PORTAL & AUTHENTICATION (LOCAL BROWSER UI)
  // =========================================================
  function configureAuthScreen(role) {
    selectedRole = role;
    const isStudent = role === "student";

    authRoleBadge.textContent = isStudent ? "Student Portal" : "Teacher Portal";
    authHeading.textContent = isStudent ? "Student Login" : "Teacher Login";
    authSubheading.textContent = isStudent
      ? "Enter your Roll Number and password to access your personal dashboard."
      : "Enter your username or email and password to manage students and subjects.";

    loginIdLabel.textContent = isStudent ? "Roll Number" : "Username / Email";
    loginIdentifier.placeholder = isStudent ? "e.g. CS-2026-001" : "e.g. prof.sana or email";

    signupIdLabel.textContent = isStudent ? "Roll Number" : "Username / Email";
    signupIdentifier.placeholder = isStudent ? "e.g. CS-2026-001" : "e.g. prof.sana";
    signupExtraLabel.textContent = isStudent ? "Semester / Section" : "Department";
    signupExtra.placeholder = isStudent ? "e.g. 5th - A" : "e.g. Computer Science";

    takeDemoBtn.textContent = isStudent
      ? "Take a Demo (Student Dashboard)"
      : "Take a Demo (Teacher Dashboard)";

    setAuthTab("login");
    loginForm.reset();
    signupForm.reset();
    clearError(loginError);
    clearError(signupError);
    showOnlyView("auth");
  }

  function setAuthTab(mode) {
    authMode = mode;
    const isLogin = mode === "login";
    authTabLogin.classList.toggle("active", isLogin);
    authTabLogin.setAttribute("aria-selected", String(isLogin));
    authTabSignup.classList.toggle("active", !isLogin);
    authTabSignup.setAttribute("aria-selected", String(!isLogin));

    loginForm.hidden = !isLogin;
    signupForm.hidden = isLogin;

    if (selectedRole === "student") {
      authHeading.textContent = isLogin ? "Student Login" : "Create Student Account";
    } else {
      authHeading.textContent = isLogin ? "Teacher Login" : "Create Teacher Account";
    }

    clearError(loginError);
    clearError(signupError);
  }

  function enterSession(session) {
    activeSession = session;
    saveSession(session);

    if (session.role === "teacher") {
      teacherDemoBadge.hidden = !session.isDemo;
      teacherWelcomeText.textContent = session.isDemo
        ? "Demo Teacher Session — manage real records, subjects, teachers, and class analytics"
        : `Welcome, ${session.name}${session.extra ? ` · ${session.extra}` : ""}`;
      showOnlyView("teacher");
      switchTeacherTab("roster");
      refreshDataPipeline();
      if (!teacherChatInitialized) {
        chatLog.innerHTML = "";
        appendChatMessage(
          chatLog,
          "bot",
          "Welcome to the Class Smart Assistant! Ask about at-risk students, top/lowest scores, subjects & teachers, or type any student's name."
        );
        teacherChatInitialized = true;
      }
    } else {
      studentDemoBadge.hidden = !session.isDemo;
      studentWelcomeName.textContent = session.isDemo
        ? "Student Demo Dashboard"
        : `Welcome, ${session.name}`;
      studentWelcomeMeta.textContent = session.isDemo
        ? "Previewing the individual student experience — no other students' records are shown here."
        : `Roll No: ${session.identifier}${session.extra ? ` · Semester ${session.extra}` : ""}`;
      showOnlyView("student");
      switchStudentTab("overview");
      refreshDataPipeline();
      if (!studentChatInitialized) {
        stuChatLog.innerHTML = "";
        appendChatMessage(
          stuChatLog,
          "bot",
          "Hi! Ask me about your score, grade, attendance, risk status, study plan, or your subjects & teachers."
        );
        studentChatInitialized = true;
      }
    }
  }

  function logout() {
    activeSession = null;
    clearSession();
    teacherChatInitialized = false;
    studentChatInitialized = false;
    showOnlyView("portal");
    showToast("Signed out.");
  }

  // =========================================================
  // TAB SWITCHING
  // =========================================================
  function switchTeacherTab(tabKey) {
    teacherTabBtns.forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.teacherTab === tabKey);
    });
    Object.entries(teacherTabs).forEach(([key, panel]) => {
      panel.hidden = key !== tabKey;
    });
  }

  function switchStudentTab(tabKey) {
    studentTabBtns.forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.studentTab === tabKey);
    });
    Object.entries(studentTabs).forEach(([key, panel]) => {
      panel.hidden = key !== tabKey;
    });
  }

  // =========================================================
  // SHARED REAL-TIME PIPELINE
  // =========================================================
  function refreshDataPipeline() {
    const result = AIEngine.evaluateAllStudents(students);
    currentModel = result.model;
    enrichedStudents = result.enriched.map((s) => ({
      ...s,
      subjectLabel: formatSubjectLabel(s.subjectId)
    }));
    clusterGroups = result.clusters;

    renderTeacherSubjectSelect();
    renderSubjectsTable();
    renderTeacherStats();
    renderStudentTable();
    renderClustersAndModel();
    updateTeacherSimulator();
    updateLiveFormPreview();
    renderStudentDashboard();
  }

  // =========================================================
  // TEACHER: SUBJECTS & TEACHERS MANAGEMENT
  // =========================================================
  function renderTeacherSubjectSelect() {
    const prevValue = studentSubjectSelect.value;
    studentSubjectSelect.innerHTML = `<option value="">General / All Subjects</option>`;
    subjects.forEach((sub) => {
      const opt = document.createElement("option");
      opt.value = sub.id;
      opt.textContent = `${sub.name} — ${sub.teacherName}`;
      studentSubjectSelect.appendChild(opt);
    });
    if (subjects.some((s) => s.id === prevValue)) {
      studentSubjectSelect.value = prevValue;
    }
  }

  function resetSubjectForm() {
    editingSubjectId = null;
    subjectForm.reset();
    subjectIdInput.value = "";
    subjectCreditsInput.value = "3";
    subjectFormHeading.textContent = "Add Subject & Teacher";
    saveSubjectBtn.textContent = "Add Subject";
    cancelSubjectEditBtn.hidden = true;
    clearError(subjectError);
  }

  function startEditSubject(id) {
    const target = subjects.find((s) => s.id === id);
    if (!target) return;
    editingSubjectId = target.id;
    subjectIdInput.value = target.id;
    subjectNameInput.value = target.name;
    subjectCodeInput.value = target.code;
    subjectCreditsInput.value = target.creditHours;
    subjectTeacherInput.value = target.teacherName;
    subjectFormHeading.textContent = "Edit Subject & Teacher";
    saveSubjectBtn.textContent = "Save Subject";
    cancelSubjectEditBtn.hidden = false;
    clearError(subjectError);
    subjectNameInput.focus();
  }

  function renderSubjectsTable() {
    subjectCountPill.textContent = `${subjects.length} ${subjects.length === 1 ? "Subject" : "Subjects"}`;
    subjectsTableBody.innerHTML = "";
    subjectsEmptyState.hidden = subjects.length > 0;

    subjects.forEach((sub) => {
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td><strong>${escapeHtml(sub.code)}</strong></td>
        <td>${escapeHtml(sub.name)}</td>
        <td>${escapeHtml(sub.teacherName)}</td>
        <td>${escapeHtml(sub.creditHours)}</td>
        <td>
          <div class="action-group">
            <button type="button" class="btn btn-sm btn-secondary" data-subject-action="edit" data-id="${escapeHtml(sub.id)}">Edit</button>
            <button type="button" class="btn btn-sm btn-danger-soft" data-subject-action="delete" data-id="${escapeHtml(sub.id)}">Delete</button>
          </div>
        </td>
      `;
      subjectsTableBody.appendChild(tr);
    });
  }

  // =========================================================
  // TEACHER: STUDENTS CRUD & ANALYTICS
  // =========================================================
  function updateLiveFormPreview() {
    if (!currentModel) return;
    const draft = {
      attendance: Number(attendanceInput.value) || 0,
      assignment: Number(assignmentInput.value) || 0,
      quiz: Number(quizInput.value) || 0,
      midterm: Number(midtermInput.value) || 0,
      studyHours: Number(studyHoursInput.value) || 0
    };
    const actualRaw = actualFinalInput.value.trim();
    const hasActual = actualRaw !== "" && !Number.isNaN(Number(actualRaw));
    const est = hasActual
      ? Math.min(100, Math.max(0, Number(actualRaw)))
      : AIEngine.predictScore(currentModel, draft);
    const grade = AIEngine.getLetterGrade(est);
    const analysis = AIEngine.analyzeRiskAndTips(draft, est);

    previewScore.textContent = hasActual ? `${est}% (Actual)` : `${est}%`;
    previewGrade.textContent = `Grade ${grade}`;
    previewRisk.className = riskBadgeClass(analysis.riskLevel);
    previewRisk.textContent = analysis.riskLevel;
  }

  function resetStudentForm() {
    editingStudentId = null;
    studentForm.reset();
    studentIdInput.value = "";
    studyHoursInput.value = "10";
    attendanceInput.value = "80";
    assignmentInput.value = "75";
    quizInput.value = "72";
    midtermInput.value = "70";
    actualFinalInput.value = "";
    studentSubjectSelect.value = "";
    formHeading.textContent = "Add New Student";
    saveBtn.textContent = "Add Student";
    cancelEditBtn.hidden = true;
    clearError(formError);
    updateLiveFormPreview();
  }

  function startEditStudent(id) {
    const target = students.find((s) => s.id === id);
    if (!target) return;
    editingStudentId = target.id;
    studentIdInput.value = target.id;
    studentNameInput.value = target.name;
    rollNoInput.value = target.rollNo;
    semesterInput.value = target.semester;
    studentSubjectSelect.value = target.subjectId || "";
    attendanceInput.value = target.attendance;
    assignmentInput.value = target.assignment;
    quizInput.value = target.quiz;
    midtermInput.value = target.midterm;
    studyHoursInput.value = target.studyHours;
    actualFinalInput.value =
      target.actualFinal !== null && target.actualFinal !== undefined ? target.actualFinal : "";

    formHeading.textContent = "Edit Student";
    saveBtn.textContent = "Save Changes";
    cancelEditBtn.hidden = false;
    clearError(formError);
    updateLiveFormPreview();
    studentNameInput.focus();
  }

  function renderTeacherStats() {
    const count = enrichedStudents.length;
    statTotal.textContent = count;
    statSubjects.textContent = subjects.length;

    if (count === 0) {
      statAvgScore.textContent = "—";
      statAvgNote.textContent = "Add records to compute";
      statAvgAttendance.textContent = "—";
      statAtRisk.textContent = "0";
      return;
    }

    const avgScore = enrichedStudents.reduce((sum, s) => sum + s.effectiveScore, 0) / count;
    const avgAtt = enrichedStudents.reduce((sum, s) => sum + s.attendance, 0) / count;
    const atRisk = enrichedStudents.filter((s) => s.riskLevel === "High Risk").length;

    statAvgScore.textContent = `${avgScore.toFixed(1)}%`;
    statAvgNote.textContent =
      currentModel.mode === "live"
        ? `Live model (${currentModel.trainedOn} labeled)`
        : "Using live entries";
    statAvgAttendance.textContent = `${avgAtt.toFixed(1)}%`;
    statAtRisk.textContent = atRisk;
  }

  function renderStudentTable() {
    const term = searchInput.value.trim().toLowerCase();
    const filter = riskFilter.value;

    const filtered = enrichedStudents.filter((s) => {
      const matchesSearch =
        !term ||
        s.name.toLowerCase().includes(term) ||
        s.rollNo.toLowerCase().includes(term) ||
        s.semester.toLowerCase().includes(term) ||
        (s.subjectLabel && s.subjectLabel.toLowerCase().includes(term));
      const matchesRisk = filter === "all" || s.riskLevel === filter;
      return matchesSearch && matchesRisk;
    });

    studentTableBody.innerHTML = "";

    if (enrichedStudents.length === 0) {
      emptyState.hidden = false;
      emptyTitle.textContent = "No student records yet";
      emptyDesc.textContent =
        "Use the form to add your first student. Live stats, groups, and assistant updates happen immediately.";
      return;
    }

    if (filtered.length === 0) {
      emptyState.hidden = false;
      emptyTitle.textContent = "No matching records";
      emptyDesc.textContent = "Try clearing the search box or switching the risk filter.";
      return;
    }

    emptyState.hidden = true;

    filtered.forEach((student) => {
      const scoreCell =
        student.actualScore !== null
          ? `<strong>${student.actualScore}%</strong> <span class="muted">(${student.grade})</span><span class="actual-tag">Actual</span>`
          : `<strong>${student.predictedScore}%</strong> <span class="muted">(${student.predictedGrade})</span>`;

      const subjectDisplay = student.subjectLabel
        ? escapeHtml(student.subjectLabel)
        : `<span class="muted">General</span>`;

      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td><strong>${escapeHtml(student.rollNo)}</strong></td>
        <td>${escapeHtml(student.name)}</td>
        <td>${subjectDisplay}</td>
        <td>${student.attendance}%</td>
        <td>${scoreCell}</td>
        <td><span class="cluster-tag">${escapeHtml(student.cluster)}</span></td>
        <td><span class="${riskBadgeClass(student.riskLevel)}">${escapeHtml(student.riskLevel)}</span></td>
        <td>
          <div class="action-group">
            <button type="button" class="btn btn-sm btn-info-soft" data-action="insight" data-id="${escapeHtml(student.id)}">Details</button>
            <button type="button" class="btn btn-sm btn-secondary" data-action="edit" data-id="${escapeHtml(student.id)}">Edit</button>
            <button type="button" class="btn btn-sm btn-danger-soft" data-action="delete" data-id="${escapeHtml(student.id)}">Delete</button>
          </div>
        </td>
      `;
      studentTableBody.appendChild(tr);
    });
  }

  function renderClustersAndModel() {
    const order = ["High Performers", "Steady Learners", "Need Support"];
    clusterContainer.innerHTML = "";

    order.forEach((groupName) => {
      const members = clusterGroups[groupName] || [];
      const memberNames =
        members.length > 0
          ? members.map((m) => m.name.split(/\s+/)[0]).join(", ")
          : "No students yet";
      const card = document.createElement("div");
      card.className = "cluster-card";
      card.innerHTML = `
        <div class="cluster-card-title">${escapeHtml(groupName)}</div>
        <div class="cluster-card-count">${members.length}</div>
        <div class="cluster-members">${escapeHtml(memberNames)}</div>
      `;
      clusterContainer.appendChild(card);
    });

    const parts = currentModel.labels.map(
      (label, i) => `${label}: ${currentModel.weights[i].toFixed(2)}`
    );
    modelWeightsText.textContent = `${parts.join("  |  ")}  |  Bias: ${currentModel.bias.toFixed(2)}`;

    if (currentModel.mode === "live") {
      modelStatusTag.textContent = `Live trained on ${currentModel.trainedOn} records (MAE ±${currentModel.mae}%)`;
      simModePill.textContent = `Live Model (${currentModel.trainedOn})`;
      simModePill.className = "pill pill-live";
    } else {
      modelStatusTag.textContent = `Baseline (${currentModel.trainedOn}/${currentModel.minRequired} actual finals added)`;
      simModePill.textContent = "Baseline Model";
      simModePill.className = "pill pill-info";
    }
  }

  function updateTeacherSimulator() {
    if (!currentModel) return;
    const simStudent = {
      attendance: Number(simAttendance.value),
      assignment: Number(simAssignment.value),
      quiz: Number(simQuiz.value),
      midterm: Number(simMidterm.value),
      studyHours: Number(simHours.value)
    };
    simAttendanceVal.textContent = `${simStudent.attendance}%`;
    simAssignmentVal.textContent = `${simStudent.assignment}%`;
    simQuizVal.textContent = `${simStudent.quiz}%`;
    simMidtermVal.textContent = `${simStudent.midterm}%`;
    simHoursVal.textContent = `${simStudent.studyHours} hrs`;

    const pred = AIEngine.predictScore(currentModel, simStudent);
    const grade = AIEngine.getLetterGrade(pred);
    const analysis = AIEngine.analyzeRiskAndTips(simStudent, pred);

    simScore.textContent = `${pred}%`;
    simGrade.textContent = `Grade ${grade}`;
    simRisk.className = riskBadgeClass(analysis.riskLevel);
    simRisk.textContent = analysis.riskLevel;
    simTip.textContent = analysis.tips[0];
  }

  function openInsightModal(studentId) {
    const student = enrichedStudents.find((s) => s.id === studentId);
    if (!student) return;

    modalTitle.textContent = student.name;
    modalSubtitle.textContent =
      `${student.rollNo} · Sem ${student.semester}` +
      `${student.subjectLabel ? ` · ${student.subjectLabel}` : ""}` +
      ` · ${student.studyHours} study hrs/wk`;
    modalScoreLabel.textContent = student.actualScore !== null ? "Actual Final" : "Estimated Final";
    modalScore.textContent = `${student.effectiveScore}%`;
    modalGrade.textContent = student.grade;
    modalCluster.textContent = student.cluster;
    modalRisk.className = riskBadgeClass(student.riskLevel);
    modalRisk.textContent = student.riskLevel;

    if (student.actualScore !== null) {
      const diff = (student.actualScore - student.predictedScore).toFixed(1);
      const sign = Number(diff) >= 0 ? "+" : "";
      modalActualRow.textContent = `Model estimate was ${student.predictedScore}% vs Actual ${student.actualScore}% (Difference: ${sign}${diff}%)`;
      modalActualRow.hidden = false;
    } else {
      modalActualRow.hidden = true;
    }

    renderBars(modalBars, student);
    modalReasons.innerHTML = student.reasons.map((r) => `<li>${escapeHtml(r)}</li>`).join("");
    modalTips.innerHTML = student.tips.map((t) => `<li>${escapeHtml(t)}</li>`).join("");
    insightModal.hidden = false;
  }

  function closeInsightModal() {
    insightModal.hidden = true;
  }

  function exportCsv() {
    if (enrichedStudents.length === 0) {
      showToast("Add at least one student before exporting CSV.");
      return;
    }

    const headers = [
      "Roll No",
      "Name",
      "Semester",
      "Subject & Teacher",
      "Attendance",
      "Assignments",
      "Quizzes",
      "Midterm",
      "Study Hours",
      "Predicted Final",
      "Actual Final",
      "Grade",
      "Group",
      "Risk Level"
    ];

    const rows = enrichedStudents.map((s) =>
      [
        s.rollNo,
        s.name,
        s.semester,
        s.subjectLabel || "General",
        s.attendance,
        s.assignment,
        s.quiz,
        s.midterm,
        s.studyHours,
        s.predictedScore,
        s.actualScore !== null ? s.actualScore : "",
        s.grade,
        s.cluster,
        s.riskLevel
      ]
        .map((v) => `"${String(v).replace(/"/g, '""')}"`)
        .join(",")
    );

    const blob = new Blob([[headers.join(","), ...rows].join("\n")], {
      type: "text/csv;charset=utf-8;"
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "student-records.csv";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast(`Exported ${enrichedStudents.length} record(s) to CSV.`);
  }

  // =========================================================
  // STUDENT DASHBOARD (PRIVACY-SCOPED PERSONAL VIEW)
  // =========================================================
  function getActiveStudentProfile() {
    if (!activeSession || activeSession.role !== "student" || activeSession.isDemo) {
      return null;
    }
    const rollKey = activeSession.identifier.trim().toLowerCase();
    return (
      enrichedStudents.find((s) => s.rollNo.trim().toLowerCase() === rollKey) || null
    );
  }

  function renderStudentDashboard() {
    if (!currentModel) return;

    // Subjects grid visible to students
    stuSubjectsCount.textContent = `${subjects.length} ${subjects.length === 1 ? "Subject" : "Subjects"}`;
    stuSubjectsGrid.innerHTML = "";
    stuSubjectsEmpty.hidden = subjects.length > 0;

    subjects.forEach((sub) => {
      const tile = document.createElement("article");
      tile.className = "subject-tile";
      tile.innerHTML = `
        <span class="subject-code">${escapeHtml(sub.code)}</span>
        <h3>${escapeHtml(sub.name)}</h3>
        <p class="subject-meta"><strong>Teacher:</strong> ${escapeHtml(sub.teacherName)}</p>
        <p class="subject-meta"><strong>Credits:</strong> ${escapeHtml(sub.creditHours)} hrs</p>
      `;
      stuSubjectsGrid.appendChild(tile);
    });

    const profile = getActiveStudentProfile();
    if (!profile) {
      stuStatScore.textContent = "—";
      stuStatScoreNote.textContent = activeSession && activeSession.isDemo
        ? "Demo mode — try Grade Calculator"
        : "Waiting for teacher record";
      stuStatGrade.textContent = "—";
      stuStatAttendance.textContent = "—";
      stuStatRisk.textContent = "—";
      studentNoRecordNotice.hidden = false;
      studentDetailGrid.hidden = true;
    } else {
      stuStatScore.textContent = `${profile.effectiveScore}%`;
      stuStatScoreNote.textContent = profile.actualScore !== null ? "Actual Final Score" : "Estimated Final Score";
      stuStatGrade.textContent = profile.grade;
      stuStatAttendance.textContent = `${profile.attendance}%`;
      stuStatRisk.textContent = profile.riskLevel;
      studentNoRecordNotice.hidden = true;
      studentDetailGrid.hidden = false;

      renderBars(stuBars, profile);
      stuReasons.innerHTML = profile.reasons.map((r) => `<li>${escapeHtml(r)}</li>`).join("");
      stuTips.innerHTML = profile.tips.map((t) => `<li>${escapeHtml(t)}</li>`).join("");

      // Sync personal calculator sliders with student's real numbers
      stuSimAtt.value = profile.attendance;
      stuSimAssign.value = profile.assignment;
      stuSimQuiz.value = profile.quiz;
      stuSimMid.value = profile.midterm;
      stuSimHours.value = profile.studyHours;
    }

    updateStudentCalculator();
  }

  function updateStudentCalculator() {
    if (!currentModel) return;
    const simStudent = {
      attendance: Number(stuSimAtt.value),
      assignment: Number(stuSimAssign.value),
      quiz: Number(stuSimQuiz.value),
      midterm: Number(stuSimMid.value),
      studyHours: Number(stuSimHours.value)
    };
    stuSimAttVal.textContent = `${simStudent.attendance}%`;
    stuSimAssignVal.textContent = `${simStudent.assignment}%`;
    stuSimQuizVal.textContent = `${simStudent.quiz}%`;
    stuSimMidVal.textContent = `${simStudent.midterm}%`;
    stuSimHoursVal.textContent = `${simStudent.studyHours} hrs`;

    const pred = AIEngine.predictScore(currentModel, simStudent);
    const grade = AIEngine.getLetterGrade(pred);
    const analysis = AIEngine.analyzeRiskAndTips(simStudent, pred);

    stuSimScore.textContent = `${pred}%`;
    stuSimGrade.textContent = `Grade ${grade}`;
    stuSimRisk.className = riskBadgeClass(analysis.riskLevel);
    stuSimRisk.textContent = analysis.riskLevel;
    stuSimTip.textContent = analysis.tips[0];
  }

  // =========================================================
  // EVENT LISTENERS
  // =========================================================
  selectStudentRoleBtn.addEventListener("click", () => configureAuthScreen("student"));
  selectTeacherRoleBtn.addEventListener("click", () => configureAuthScreen("teacher"));
  backToRolesBtn.addEventListener("click", () => showOnlyView("portal"));

  authTabLogin.addEventListener("click", () => setAuthTab("login"));
  authTabSignup.addEventListener("click", () => setAuthTab("signup"));

  signupForm.addEventListener("submit", (event) => {
    event.preventDefault();
    clearError(signupError);

    const name = signupName.value.trim();
    const identifier = signupIdentifier.value.trim();
    const extra = signupExtra.value.trim();
    const password = signupPassword.value;

    if (!name || !identifier || !extra || !password) {
      showError(signupError, "Please fill in all fields to create your account.");
      return;
    }

    if (password.length < 4) {
      showError(signupError, "Password must be at least 4 characters long.");
      return;
    }

    const listKey = selectedRole === "student" ? "students" : "teachers";
    const exists = accounts[listKey].some(
      (acc) => acc.identifier.toLowerCase() === identifier.toLowerCase()
    );
    if (exists) {
      showError(
        signupError,
        selectedRole === "student"
          ? `An account with Roll Number "${identifier}" already exists.`
          : `An account with "${identifier}" already exists.`
      );
      return;
    }

    const newAccount = {
      name,
      identifier,
      extra,
      passwordHash: simpleLocalHash(password)
    };
    accounts[listKey].push(newAccount);
    saveAccounts(accounts);

    showToast(`Account created! Use "${identifier}" & your password to login anytime.`);
    enterSession({
      role: selectedRole,
      name: newAccount.name,
      identifier: newAccount.identifier,
      extra: newAccount.extra,
      isDemo: false
    });
  });

  loginForm.addEventListener("submit", (event) => {
    event.preventDefault();
    clearError(loginError);

    const identifier = loginIdentifier.value.trim();
    const password = loginPassword.value;

    if (!identifier || !password) {
      showError(loginError, "Please enter your ID and password.");
      return;
    }

    const listKey = selectedRole === "student" ? "students" : "teachers";
    const match = accounts[listKey].find(
      (acc) => acc.identifier.toLowerCase() === identifier.toLowerCase()
    );

    if (!match) {
      showError(
        loginError,
        'Account not found. Click "Create Account" to register first, or use "Take a Demo".'
      );
      return;
    }

    if (match.passwordHash !== simpleLocalHash(password)) {
      showError(loginError, "Incorrect password. Please try again.");
      return;
    }

    showToast(`Welcome back, ${match.name}!`);
    enterSession({
      role: selectedRole,
      name: match.name,
      identifier: match.identifier,
      extra: match.extra,
      isDemo: false
    });
  });

  takeDemoBtn.addEventListener("click", () => {
    showToast(
      selectedRole === "student"
        ? "Entered Student Demo Dashboard."
        : "Entered Teacher Demo Dashboard."
    );
    enterSession({
      role: selectedRole,
      name: selectedRole === "student" ? "Demo Student" : "Demo Teacher",
      identifier: selectedRole === "student" ? "DEMO-STUDENT" : "DEMO-TEACHER",
      extra: "",
      isDemo: true
    });
  });

  teacherLogoutBtn.addEventListener("click", logout);
  studentLogoutBtn.addEventListener("click", logout);

  teacherTabBtns.forEach((btn) => {
    btn.addEventListener("click", () => switchTeacherTab(btn.dataset.teacherTab));
  });

  studentTabBtns.forEach((btn) => {
    btn.addEventListener("click", () => switchStudentTab(btn.dataset.studentTab));
  });

  // Teacher: Subject CRUD
  subjectForm.addEventListener("submit", (event) => {
    event.preventDefault();
    clearError(subjectError);

    const name = subjectNameInput.value.trim();
    const code = subjectCodeInput.value.trim();
    const teacherName = subjectTeacherInput.value.trim();
    const creditHours = Number(subjectCreditsInput.value);

    if (!name || !code || !teacherName) {
      showError(subjectError, "Please enter subject name, code, and assigned teacher name.");
      return;
    }

    if (Number.isNaN(creditHours) || creditHours < 1 || creditHours > 6) {
      showError(subjectError, "Credit hours must be between 1 and 6.");
      return;
    }

    const duplicate = subjects.find(
      (s) => s.code.toLowerCase() === code.toLowerCase() && s.id !== editingSubjectId
    );
    if (duplicate) {
      showError(subjectError, `Subject code "${code}" already exists.`);
      return;
    }

    const wasEditing = Boolean(editingSubjectId);
    if (wasEditing) {
      subjects = subjects.map((s) =>
        s.id === editingSubjectId ? { ...s, name, code, teacherName, creditHours } : s
      );
    } else {
      subjects.push({ id: `sub-${Date.now()}`, name, code, teacherName, creditHours });
    }

    saveSubjects(subjects);
    resetSubjectForm();
    refreshDataPipeline();
    showToast(
      wasEditing
        ? `${name} updated.`
        : `${name} assigned to ${teacherName}.`
    );
  });

  cancelSubjectEditBtn.addEventListener("click", resetSubjectForm);

  subjectsTableBody.addEventListener("click", (event) => {
    const btn = event.target.closest("button[data-subject-action]");
    if (!btn) return;
    const { subjectAction, id } = btn.dataset;

    if (subjectAction === "edit") {
      startEditSubject(id);
    } else if (subjectAction === "delete") {
      const target = subjects.find((s) => s.id === id);
      if (target && confirm(`Delete subject "${target.name}"?`)) {
        subjects = subjects.filter((s) => s.id !== id);
        if (editingSubjectId === id) resetSubjectForm();
        saveSubjects(subjects);
        refreshDataPipeline();
        showToast(`${target.name} removed.`);
      }
    }
  });

  // Teacher: Student CRUD
  studentForm.addEventListener("submit", (event) => {
    event.preventDefault();
    clearError(formError);

    const name = studentNameInput.value.trim();
    const rollNo = rollNoInput.value.trim();
    const semester = semesterInput.value.trim();
    const subjectId = studentSubjectSelect.value;
    const studyHours = Number(studyHoursInput.value);
    const attendance = Number(attendanceInput.value);
    const assignment = Number(assignmentInput.value);
    const quiz = Number(quizInput.value);
    const midterm = Number(midtermInput.value);
    const actualRaw = actualFinalInput.value.trim();

    if (!name || !rollNo || !semester) {
      showError(formError, "Please enter student name, roll number, and semester.");
      return;
    }

    if ([attendance, assignment, quiz, midterm].some((v) => Number.isNaN(v) || v < 0 || v > 100)) {
      showError(formError, "Attendance, assignments, quizzes, and midterm must be between 0 and 100.");
      return;
    }

    if (Number.isNaN(studyHours) || studyHours < 0 || studyHours > 60) {
      showError(formError, "Study hours per week must be between 0 and 60.");
      return;
    }

    let actualFinal = null;
    if (actualRaw !== "") {
      const parsed = Number(actualRaw);
      if (Number.isNaN(parsed) || parsed < 0 || parsed > 100) {
        showError(formError, "Actual final score must be between 0 and 100 (or leave blank).");
        return;
      }
      actualFinal = parsed;
    }

    const duplicate = students.find(
      (s) => s.rollNo.toLowerCase() === rollNo.toLowerCase() && s.id !== editingStudentId
    );
    if (duplicate) {
      showError(formError, `Roll number "${rollNo}" already exists.`);
      return;
    }

    const wasEditing = Boolean(editingStudentId);
    if (wasEditing) {
      students = students.map((s) =>
        s.id === editingStudentId
          ? { ...s, name, rollNo, semester, subjectId, attendance, assignment, quiz, midterm, studyHours, actualFinal }
          : s
      );
    } else {
      students.push({
        id: `stu-${Date.now()}`,
        rollNo,
        name,
        semester,
        subjectId,
        attendance,
        assignment,
        quiz,
        midterm,
        studyHours,
        actualFinal
      });
    }

    saveStudents(students);
    resetStudentForm();
    refreshDataPipeline();
    showToast(
      wasEditing
        ? `${name} updated — live stats refreshed.`
        : `${name} added — stats, groups & assistant updated.`
    );
  });

  [attendanceInput, assignmentInput, quizInput, midtermInput, studyHoursInput, actualFinalInput].forEach(
    (input) => input.addEventListener("input", updateLiveFormPreview)
  );

  cancelEditBtn.addEventListener("click", resetStudentForm);
  searchInput.addEventListener("input", renderStudentTable);
  riskFilter.addEventListener("change", renderStudentTable);

  studentTableBody.addEventListener("click", (event) => {
    const btn = event.target.closest("button[data-action]");
    if (!btn) return;
    const { action, id } = btn.dataset;

    if (action === "insight") {
      openInsightModal(id);
    } else if (action === "edit") {
      startEditStudent(id);
    } else if (action === "delete") {
      const target = students.find((s) => s.id === id);
      if (target && confirm(`Delete student "${target.name}"?`)) {
        students = students.filter((s) => s.id !== id);
        if (editingStudentId === id) resetStudentForm();
        saveStudents(students);
        refreshDataPipeline();
        showToast(`${target.name} removed.`);
      }
    }
  });

  [simAttendance, simAssignment, simQuiz, simMidterm, simHours].forEach((slider) => {
    slider.addEventListener("input", updateTeacherSimulator);
  });

  [stuSimAtt, stuSimAssign, stuSimQuiz, stuSimMid, stuSimHours].forEach((slider) => {
    slider.addEventListener("input", updateStudentCalculator);
  });

  // Teacher Chat
  chatForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const query = chatInput.value.trim();
    if (!query) return;
    appendChatMessage(chatLog, "user", query);
    appendChatMessage(
      chatLog,
      "bot",
      AIEngine.answerTeacherQuery(query, enrichedStudents, currentModel, subjects)
    );
    chatInput.value = "";
  });

  teacherChipBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const query = btn.dataset.query;
      appendChatMessage(chatLog, "user", query);
      appendChatMessage(
        chatLog,
        "bot",
        AIEngine.answerTeacherQuery(query, enrichedStudents, currentModel, subjects)
      );
    });
  });

  // Student Chat (privacy-scoped)
  stuChatForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const query = stuChatInput.value.trim();
    if (!query) return;
    appendChatMessage(stuChatLog, "user", query);
    appendChatMessage(
      stuChatLog,
      "bot",
      AIEngine.answerStudentQuery(query, getActiveStudentProfile(), subjects)
    );
    stuChatInput.value = "";
  });

  stuChipBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const query = btn.dataset.query;
      appendChatMessage(stuChatLog, "user", query);
      appendChatMessage(
        stuChatLog,
        "bot",
        AIEngine.answerStudentQuery(query, getActiveStudentProfile(), subjects)
      );
    });
  });

  // Modal & Export
  closeModalBtn.addEventListener("click", closeInsightModal);
  insightModal.addEventListener("click", (event) => {
    if (event.target === insightModal) closeInsightModal();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !insightModal.hidden) closeInsightModal();
  });
  exportCsvBtn.addEventListener("click", exportCsv);

  // Restore session if active, otherwise open Role Portal
  if (activeSession && (activeSession.role === "teacher" || activeSession.role === "student")) {
    enterSession(activeSession);
  } else {
    showOnlyView("portal");
  }
});
