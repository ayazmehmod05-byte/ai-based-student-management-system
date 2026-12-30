// Controller for Student Management System
// Includes Role Portal, Local Login/Signup + Take a Demo, Teacher Dashboard (3 tabs), and Student Dashboard (3 tabs)

document.addEventListener("DOMContentLoaded", () => {
  // Persisted client-side state (zero sample data, no backend database yet)
  let students = loadStudents();
  let accounts = loadAccounts();
  let activeSession = loadSession();

  let selectedRole = "student";
  let currentModel = null;
  let enrichedStudents = [];
  let selfMarksRaw = [];
  let enrichedSelfMarks = [];
  let clusterGroups = {};
  let editingStudentId = null;
  let editingSelfMarkId = null;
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
  const loginSubjectGroup = document.getElementById("loginSubjectGroup");
  const loginSubject = document.getElementById("loginSubject");
  const loginPassword = document.getElementById("loginPassword");
  const loginError = document.getElementById("loginError");

  const signupForm = document.getElementById("signupForm");
  const signupNameLabel = document.getElementById("signupNameLabel");
  const signupName = document.getElementById("signupName");
  const signupRollGroup = document.getElementById("signupRollGroup");
  const signupRollNo = document.getElementById("signupRollNo");
  const signupExtraLabel = document.getElementById("signupExtraLabel");
  const signupExtra = document.getElementById("signupExtra");
  const signupPassword = document.getElementById("signupPassword");
  const signupError = document.getElementById("signupError");

  const takeDemoBtn = document.getElementById("takeDemoBtn");

  // --- Teacher Header & Tabs ---
  const teacherSubjectBadge = document.getElementById("teacherSubjectBadge");
  const teacherDemoBadge = document.getElementById("teacherDemoBadge");
  const teacherWelcomeText = document.getElementById("teacherWelcomeText");
  const teacherLogoutBtn = document.getElementById("teacherLogoutBtn");
  const exportCsvBtn = document.getElementById("exportCsvBtn");
  const teacherTabBtns = document.querySelectorAll("[data-teacher-tab]");
  const teacherTabs = {
    roster: document.getElementById("teacherRosterTab"),
    analytics: document.getElementById("teacherAnalyticsTab"),
    assistant: document.getElementById("teacherAssistantTab")
  };

  // --- Teacher Stats ---
  const statTotal = document.getElementById("statTotal");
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
    calculator: document.getElementById("studentCalculatorTab"),
    assistant: document.getElementById("studentAssistantTab")
  };

  // --- Student Overview, Calculator, Assistant ---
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
  const stuSelfSummarySection = document.getElementById("stuSelfSummarySection");
  const stuSelfCountPill = document.getElementById("stuSelfCountPill");
  const stuSelfSummaryGrid = document.getElementById("stuSelfSummaryGrid");

  // --- Student Self-Check Marks Form & Table ---
  const stuMarksForm = document.getElementById("stuMarksForm");
  const stuMarksFormHeading = document.getElementById("stuMarksFormHeading");
  const stuMarkIdInput = document.getElementById("stuMarkId");
  const stuSubjectNameInput = document.getElementById("stuSubjectName");
  const stuAttendanceInput = document.getElementById("stuAttendance");
  const stuAssignmentInput = document.getElementById("stuAssignment");
  const stuQuizInput = document.getElementById("stuQuiz");
  const stuMidtermInput = document.getElementById("stuMidterm");
  const stuStudyHoursInput = document.getElementById("stuStudyHours");
  const stuActualFinalInput = document.getElementById("stuActualFinal");
  const stuPreviewScore = document.getElementById("stuPreviewScore");
  const stuPreviewGrade = document.getElementById("stuPreviewGrade");
  const stuPreviewRisk = document.getElementById("stuPreviewRisk");
  const stuMarksError = document.getElementById("stuMarksError");
  const stuSaveMarkBtn = document.getElementById("stuSaveMarkBtn");
  const stuCancelMarkEditBtn = document.getElementById("stuCancelMarkEditBtn");
  const stuMarksAvgPill = document.getElementById("stuMarksAvgPill");
  const stuMarksTableBody = document.getElementById("stuMarksTableBody");
  const stuMarksEmptyState = document.getElementById("stuMarksEmptyState");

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
  const modalBackdropTag = insightModal.querySelector(".modal-tag");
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
  // Student: Roll Number + Password (Signup: Name, Roll No, Semester, Password)
  // Teacher: Teacher Name + Subject Name + Password (Signup & Login)
  // =========================================================
  function configureAuthScreen(role) {
    selectedRole = role;
    const isStudent = role === "student";

    authRoleBadge.textContent = isStudent ? "Student Portal" : "Teacher Portal";
    authSubheading.textContent = isStudent
      ? "Enter your Roll Number and password to access your personal dashboard."
      : "Enter your name, subject name, and password to access your class dashboard.";

    // Login form fields
    loginIdLabel.textContent = isStudent ? "Roll Number" : "Teacher Name";
    loginIdentifier.placeholder = isStudent ? "e.g. CS-2026-001" : "e.g. Dr. Sana Ahmed";
    loginSubjectGroup.hidden = isStudent;

    // Signup form fields
    signupNameLabel.textContent = isStudent ? "Full Name" : "Teacher Name";
    signupName.placeholder = isStudent ? "Enter your full name" : "e.g. Dr. Sana Ahmed";
    signupRollGroup.hidden = !isStudent;
    signupExtraLabel.textContent = isStudent ? "Semester / Section" : "Subject Name";
    signupExtra.placeholder = isStudent ? "e.g. 5th - A" : "e.g. Artificial Intelligence";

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
      if (session.subject) {
        teacherSubjectBadge.textContent = session.subject;
        teacherSubjectBadge.hidden = false;
      } else {
        teacherSubjectBadge.hidden = true;
      }

      teacherWelcomeText.textContent = session.isDemo
        ? "Demo Teacher Session — manage student records, risk alerts, and live class analytics"
        : `Welcome, ${session.name}${session.subject ? ` · Subject: ${session.subject}` : ""}`;

      showOnlyView("teacher");
      switchTeacherTab("roster");
      refreshDataPipeline();
      if (!teacherChatInitialized) {
        chatLog.innerHTML = "";
        appendChatMessage(
          chatLog,
          "bot",
          "Welcome to the Class Smart Assistant! Ask about at-risk students, top/lowest scores, pass/fail status, or type any student's name."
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
        : `Roll No: ${session.rollNo}${session.semester ? ` · Semester ${session.semester}` : ""}`;

      showOnlyView("student");
      switchStudentTab("overview");
      selfMarksRaw = loadSelfMarks(getActiveStudentOwnerKey());
      resetSelfMarkForm();
      refreshDataPipeline();
      if (!studentChatInitialized) {
        stuChatLog.innerHTML = "";
        appendChatMessage(
          stuChatLog,
          "bot",
          "Hi! Check your subject marks in 'Marks & Grades', then ask me about your score, checked subjects, attendance, risk status, or study plan."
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
    enrichedStudents = result.enriched;
    clusterGroups = result.clusters;

    renderTeacherStats();
    renderStudentTable();
    renderClustersAndModel();
    updateTeacherSimulator();
    updateLiveFormPreview();
    renderStudentDashboard();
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
        s.semester.toLowerCase().includes(term);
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

      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td><strong>${escapeHtml(student.rollNo)}</strong></td>
        <td>${escapeHtml(student.name)}</td>
        <td>${escapeHtml(student.semester)}</td>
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

    modalBackdropTag.textContent = "Student Report";
    modalTitle.textContent = student.name;
    modalSubtitle.textContent = `${student.rollNo} · Sem ${student.semester} · ${student.studyHours} study hrs/wk`;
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
  // STUDENT DASHBOARD (PRIVACY-SCOPED PERSONAL VIEW + SELF-CHECK)
  // =========================================================
  function getActiveStudentOwnerKey() {
    if (!activeSession || activeSession.role !== "student") return null;
    if (activeSession.isDemo) return "demo-student";
    return (activeSession.rollNo || "").trim().toLowerCase() || null;
  }

  function getActiveStudentProfile() {
    if (!activeSession || activeSession.role !== "student" || activeSession.isDemo) {
      return null;
    }
    const rollKey = (activeSession.rollNo || "").trim().toLowerCase();
    return enrichedStudents.find((s) => s.rollNo.trim().toLowerCase() === rollKey) || null;
  }

  function evaluateSelfMarks(entries, model) {
    return entries.map((entry) => {
      const predictedScore = AIEngine.predictScore(model, entry);
      const hasActual =
        entry.actualFinal !== null &&
        entry.actualFinal !== undefined &&
        entry.actualFinal !== "" &&
        !Number.isNaN(Number(entry.actualFinal));
      const actualScore = hasActual ? Math.min(100, Math.max(0, Number(entry.actualFinal))) : null;
      const effectiveScore = hasActual ? actualScore : predictedScore;
      const grade = AIEngine.getLetterGrade(effectiveScore);
      const predictedGrade = AIEngine.getLetterGrade(predictedScore);
      const analysis = AIEngine.analyzeRiskAndTips(entry, effectiveScore);

      return {
        ...entry,
        predictedScore,
        predictedGrade,
        actualScore,
        effectiveScore,
        grade,
        riskLevel: analysis.riskLevel,
        riskScore: analysis.riskScore,
        reasons: analysis.reasons,
        tips: analysis.tips
      };
    });
  }

  function updateStudentMarkPreview() {
    if (!currentModel) return;
    const draft = {
      attendance: Number(stuAttendanceInput.value) || 0,
      assignment: Number(stuAssignmentInput.value) || 0,
      quiz: Number(stuQuizInput.value) || 0,
      midterm: Number(stuMidtermInput.value) || 0,
      studyHours: Number(stuStudyHoursInput.value) || 0
    };
    const actualRaw = stuActualFinalInput.value.trim();
    const hasActual = actualRaw !== "" && !Number.isNaN(Number(actualRaw));
    const est = hasActual
      ? Math.min(100, Math.max(0, Number(actualRaw)))
      : AIEngine.predictScore(currentModel, draft);
    const grade = AIEngine.getLetterGrade(est);
    const analysis = AIEngine.analyzeRiskAndTips(draft, est);

    stuPreviewScore.textContent = hasActual ? `${est}% (Actual)` : `${est}%`;
    stuPreviewGrade.textContent = `Grade ${grade}`;
    stuPreviewRisk.className = riskBadgeClass(analysis.riskLevel);
    stuPreviewRisk.textContent = analysis.riskLevel;
  }

  function resetSelfMarkForm() {
    editingSelfMarkId = null;
    stuMarksForm.reset();
    stuMarkIdInput.value = "";
    stuAttendanceInput.value = "80";
    stuAssignmentInput.value = "75";
    stuQuizInput.value = "72";
    stuMidtermInput.value = "70";
    stuStudyHoursInput.value = "10";
    stuActualFinalInput.value = "";
    stuMarksFormHeading.textContent = "Check Subject Marks & Grade";
    stuSaveMarkBtn.textContent = "Save & Check Grade";
    stuCancelMarkEditBtn.hidden = true;
    clearError(stuMarksError);
    updateStudentMarkPreview();
  }

  function startEditSelfMark(id) {
    const target = selfMarksRaw.find((m) => m.id === id);
    if (!target) return;
    editingSelfMarkId = target.id;
    stuMarkIdInput.value = target.id;
    stuSubjectNameInput.value = target.subjectName;
    stuAttendanceInput.value = target.attendance;
    stuAssignmentInput.value = target.assignment;
    stuQuizInput.value = target.quiz;
    stuMidtermInput.value = target.midterm;
    stuStudyHoursInput.value = target.studyHours;
    stuActualFinalInput.value =
      target.actualFinal !== null && target.actualFinal !== undefined ? target.actualFinal : "";

    stuMarksFormHeading.textContent = "Edit Subject Marks";
    stuSaveMarkBtn.textContent = "Update Marks";
    stuCancelMarkEditBtn.hidden = false;
    clearError(stuMarksError);
    updateStudentMarkPreview();
    stuSubjectNameInput.focus();
  }

  function openSelfMarkModal(id) {
    const entry = enrichedSelfMarks.find((m) => m.id === id);
    if (!entry) return;

    modalBackdropTag.textContent = "Self-Check Subject Report";
    modalTitle.textContent = entry.subjectName;
    modalSubtitle.textContent = `Personal Check · ${entry.studyHours} study hrs/week`;
    modalScoreLabel.textContent = entry.actualScore !== null ? "Actual Final" : "Estimated Final";
    modalScore.textContent = `${entry.effectiveScore}%`;
    modalGrade.textContent = entry.grade;
    modalCluster.textContent = entry.effectiveScore >= 80 ? "Strong" : entry.effectiveScore >= 60 ? "Steady" : "Focus";
    modalRisk.className = riskBadgeClass(entry.riskLevel);
    modalRisk.textContent = entry.riskLevel;

    if (entry.actualScore !== null) {
      const diff = (entry.actualScore - entry.predictedScore).toFixed(1);
      const sign = Number(diff) >= 0 ? "+" : "";
      modalActualRow.textContent = `Model estimate was ${entry.predictedScore}% vs Actual ${entry.actualScore}% (Difference: ${sign}${diff}%)`;
      modalActualRow.hidden = false;
    } else {
      modalActualRow.hidden = true;
    }

    renderBars(modalBars, entry);
    modalReasons.innerHTML = entry.reasons.map((r) => `<li>${escapeHtml(r)}</li>`).join("");
    modalTips.innerHTML = entry.tips.map((t) => `<li>${escapeHtml(t)}</li>`).join("");
    insightModal.hidden = false;
  }

  function renderStudentSelfMarks() {
    enrichedSelfMarks = evaluateSelfMarks(selfMarksRaw, currentModel);

    // Table in "Marks & Grades" tab
    stuMarksTableBody.innerHTML = "";
    stuMarksEmptyState.hidden = enrichedSelfMarks.length > 0;

    if (enrichedSelfMarks.length === 0) {
      stuMarksAvgPill.textContent = "Avg: —";
    } else {
      const avg =
        enrichedSelfMarks.reduce((sum, m) => sum + m.effectiveScore, 0) / enrichedSelfMarks.length;
      stuMarksAvgPill.textContent = `Avg: ${avg.toFixed(1)}% (${AIEngine.getLetterGrade(avg)})`;
    }

    enrichedSelfMarks.forEach((entry) => {
      const scoreCell =
        entry.actualScore !== null
          ? `<strong>${entry.actualScore}%</strong> <span class="muted">(${entry.grade})</span><span class="actual-tag">Actual</span>`
          : `<strong>${entry.predictedScore}%</strong> <span class="muted">(${entry.predictedGrade})</span>`;

      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td><strong>${escapeHtml(entry.subjectName)}</strong></td>
        <td>${entry.attendance}%</td>
        <td>${entry.assignment}%</td>
        <td>${entry.quiz}%</td>
        <td>${entry.midterm}%</td>
        <td>${scoreCell}</td>
        <td><span class="${riskBadgeClass(entry.riskLevel)}">${escapeHtml(entry.riskLevel)}</span></td>
        <td>
          <div class="action-group">
            <button type="button" class="btn btn-sm btn-info-soft" data-self-action="insight" data-id="${escapeHtml(entry.id)}">Details</button>
            <button type="button" class="btn btn-sm btn-secondary" data-self-action="edit" data-id="${escapeHtml(entry.id)}">Edit</button>
            <button type="button" class="btn btn-sm btn-danger-soft" data-self-action="delete" data-id="${escapeHtml(entry.id)}">Delete</button>
          </div>
        </td>
      `;
      stuMarksTableBody.appendChild(tr);
    });

    // Summary cards in "My Overview" tab
    stuSelfSummarySection.hidden = enrichedSelfMarks.length === 0;
    stuSelfCountPill.textContent = `${enrichedSelfMarks.length} ${enrichedSelfMarks.length === 1 ? "Subject" : "Subjects"}`;
    stuSelfSummaryGrid.innerHTML = "";

    enrichedSelfMarks.forEach((entry) => {
      const tile = document.createElement("article");
      tile.className = "self-tile";
      tile.innerHTML = `
        <div class="self-tile-head">
          <strong>${escapeHtml(entry.subjectName)}</strong>
          <span class="self-tag">Self-Check</span>
        </div>
        <div class="self-tile-score">${entry.effectiveScore}% <span class="grade-chip">Grade ${escapeHtml(entry.grade)}</span></div>
        <div class="self-tile-meta">Att: ${entry.attendance}% · Assign: ${entry.assignment}% · Quiz: ${entry.quiz}% · Mid: ${entry.midterm}%</div>
        <div><span class="${riskBadgeClass(entry.riskLevel)}">${escapeHtml(entry.riskLevel)}</span></div>
      `;
      stuSelfSummaryGrid.appendChild(tile);
    });

    updateStudentMarkPreview();
  }

  function renderStudentDashboard() {
    if (!currentModel) return;

    // Reload owner-scoped self marks when in student session
    if (activeSession && activeSession.role === "student") {
      selfMarksRaw = loadSelfMarks(getActiveStudentOwnerKey());
    }
    renderStudentSelfMarks();

    const profile = getActiveStudentProfile();
    if (!profile) {
      if (enrichedSelfMarks.length > 0) {
        const avgScore =
          enrichedSelfMarks.reduce((sum, m) => sum + m.effectiveScore, 0) / enrichedSelfMarks.length;
        const avgAtt =
          enrichedSelfMarks.reduce((sum, m) => sum + m.attendance, 0) / enrichedSelfMarks.length;
        const highCount = enrichedSelfMarks.filter((m) => m.riskLevel === "High Risk").length;
        stuStatScore.textContent = `${avgScore.toFixed(1)}%`;
        stuStatScoreNote.textContent = `Self-check avg (${enrichedSelfMarks.length} subj.)`;
        stuStatGrade.textContent = AIEngine.getLetterGrade(avgScore);
        stuStatAttendance.textContent = `${avgAtt.toFixed(1)}%`;
        stuStatRisk.textContent = highCount > 0 ? `${highCount} High Risk` : "Low Risk";
      } else {
        stuStatScore.textContent = "—";
        stuStatScoreNote.textContent =
          activeSession && activeSession.isDemo
            ? "Demo mode — check marks in Marks & Grades"
            : "Waiting for teacher record";
        stuStatGrade.textContent = "—";
        stuStatAttendance.textContent = "—";
        stuStatRisk.textContent = "—";
      }
      studentNoRecordNotice.hidden = false;
      studentDetailGrid.hidden = true;
    } else {
      stuStatScore.textContent = `${profile.effectiveScore}%`;
      stuStatScoreNote.textContent =
        profile.actualScore !== null ? "Actual Final Score" : "Estimated Final Score";
      stuStatGrade.textContent = profile.grade;
      stuStatAttendance.textContent = `${profile.attendance}%`;
      stuStatRisk.textContent = profile.riskLevel;
      studentNoRecordNotice.hidden = true;
      studentDetailGrid.hidden = false;

      renderBars(stuBars, profile);
      stuReasons.innerHTML = profile.reasons.map((r) => `<li>${escapeHtml(r)}</li>`).join("");
      stuTips.innerHTML = profile.tips.map((t) => `<li>${escapeHtml(t)}</li>`).join("");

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
    const extra = signupExtra.value.trim();
    const password = signupPassword.value;

    if (selectedRole === "student") {
      const rollNo = signupRollNo.value.trim();
      if (!name || !rollNo || !extra || !password) {
        showError(signupError, "Please fill in all fields to create your student account.");
        return;
      }
      if (password.length < 4) {
        showError(signupError, "Password must be at least 4 characters long.");
        return;
      }
      const exists = accounts.students.some(
        (acc) => acc.rollNo.toLowerCase() === rollNo.toLowerCase()
      );
      if (exists) {
        showError(signupError, `An account with Roll Number "${rollNo}" already exists.`);
        return;
      }

      const newAccount = {
        name,
        rollNo,
        semester: extra,
        passwordHash: simpleLocalHash(password)
      };
      accounts.students.push(newAccount);
      saveAccounts(accounts);

      showToast(`Student account created! Login anytime with "${rollNo}".`);
      enterSession({
        role: "student",
        name: newAccount.name,
        rollNo: newAccount.rollNo,
        semester: newAccount.semester,
        isDemo: false
      });
    } else {
      // Teacher signup: Teacher Name + Subject Name + Password
      if (!name || !extra || !password) {
        showError(signupError, "Please enter teacher name, subject name, and password.");
        return;
      }
      if (password.length < 4) {
        showError(signupError, "Password must be at least 4 characters long.");
        return;
      }
      const exists = accounts.teachers.some(
        (acc) =>
          acc.name.toLowerCase() === name.toLowerCase() &&
          acc.subject.toLowerCase() === extra.toLowerCase()
      );
      if (exists) {
        showError(
          signupError,
          `A teacher account for "${name}" (${extra}) already exists.`
        );
        return;
      }

      const newAccount = {
        name,
        subject: extra,
        passwordHash: simpleLocalHash(password)
      };
      accounts.teachers.push(newAccount);
      saveAccounts(accounts);

      showToast(`Teacher account created for ${name} (${extra}).`);
      enterSession({
        role: "teacher",
        name: newAccount.name,
        subject: newAccount.subject,
        isDemo: false
      });
    }
  });

  loginForm.addEventListener("submit", (event) => {
    event.preventDefault();
    clearError(loginError);

    const identifier = loginIdentifier.value.trim();
    const password = loginPassword.value;

    if (selectedRole === "student") {
      if (!identifier || !password) {
        showError(loginError, "Please enter your Roll Number and password.");
        return;
      }

      const match = accounts.students.find(
        (acc) => acc.rollNo.toLowerCase() === identifier.toLowerCase()
      );
      if (!match) {
        showError(
          loginError,
          'Student account not found. Click "Create Account" first, or use "Take a Demo".'
        );
        return;
      }
      if (match.passwordHash !== simpleLocalHash(password)) {
        showError(loginError, "Incorrect password. Please try again.");
        return;
      }

      showToast(`Welcome back, ${match.name}!`);
      enterSession({
        role: "student",
        name: match.name,
        rollNo: match.rollNo,
        semester: match.semester,
        isDemo: false
      });
    } else {
      // Teacher login: Teacher Name + Subject Name + Password
      const subject = loginSubject.value.trim();
      if (!identifier || !subject || !password) {
        showError(loginError, "Please enter teacher name, subject name, and password.");
        return;
      }

      const match = accounts.teachers.find(
        (acc) =>
          acc.name.toLowerCase() === identifier.toLowerCase() &&
          acc.subject.toLowerCase() === subject.toLowerCase()
      );
      if (!match) {
        showError(
          loginError,
          'Teacher account not found for that name and subject. Click "Create Account" first, or use "Take a Demo".'
        );
        return;
      }
      if (match.passwordHash !== simpleLocalHash(password)) {
        showError(loginError, "Incorrect password. Please try again.");
        return;
      }

      showToast(`Welcome back, ${match.name} (${match.subject})!`);
      enterSession({
        role: "teacher",
        name: match.name,
        subject: match.subject,
        isDemo: false
      });
    }
  });

  takeDemoBtn.addEventListener("click", () => {
    showToast(
      selectedRole === "student"
        ? "Entered Student Demo Dashboard."
        : "Entered Teacher Demo Dashboard."
    );
    enterSession(
      selectedRole === "student"
        ? { role: "student", name: "Demo Student", rollNo: "DEMO-STUDENT", semester: "", isDemo: true }
        : { role: "teacher", name: "Demo Teacher", subject: "", isDemo: true }
    );
  });

  teacherLogoutBtn.addEventListener("click", logout);
  studentLogoutBtn.addEventListener("click", logout);

  teacherTabBtns.forEach((btn) => {
    btn.addEventListener("click", () => switchTeacherTab(btn.dataset.teacherTab));
  });

  studentTabBtns.forEach((btn) => {
    btn.addEventListener("click", () => switchStudentTab(btn.dataset.studentTab));
  });

  // Teacher: Student CRUD
  studentForm.addEventListener("submit", (event) => {
    event.preventDefault();
    clearError(formError);

    const name = studentNameInput.value.trim();
    const rollNo = rollNoInput.value.trim();
    const semester = semesterInput.value.trim();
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
          ? { ...s, name, rollNo, semester, attendance, assignment, quiz, midterm, studyHours, actualFinal }
          : s
      );
    } else {
      students.push({
        id: `stu-${Date.now()}`,
        rollNo,
        name,
        semester,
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
      AIEngine.answerTeacherQuery(query, enrichedStudents, currentModel, activeSession)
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
        AIEngine.answerTeacherQuery(query, enrichedStudents, currentModel, activeSession)
      );
    });
  });

  // Student: Self-Check Subject Marks CRUD (uses exact same AI/grading logic as Teacher)
  stuMarksForm.addEventListener("submit", (event) => {
    event.preventDefault();
    clearError(stuMarksError);

    const subjectName = stuSubjectNameInput.value.trim();
    const attendance = Number(stuAttendanceInput.value);
    const assignment = Number(stuAssignmentInput.value);
    const quiz = Number(stuQuizInput.value);
    const midterm = Number(stuMidtermInput.value);
    const studyHours = Number(stuStudyHoursInput.value);
    const actualRaw = stuActualFinalInput.value.trim();

    if (!subjectName) {
      showError(stuMarksError, "Please enter a subject name.");
      return;
    }

    if ([attendance, assignment, quiz, midterm].some((v) => Number.isNaN(v) || v < 0 || v > 100)) {
      showError(stuMarksError, "Attendance, assignments, quizzes, and midterm must be between 0 and 100.");
      return;
    }

    if (Number.isNaN(studyHours) || studyHours < 0 || studyHours > 60) {
      showError(stuMarksError, "Study hours per week must be between 0 and 60.");
      return;
    }

    let actualFinal = null;
    if (actualRaw !== "") {
      const parsed = Number(actualRaw);
      if (Number.isNaN(parsed) || parsed < 0 || parsed > 100) {
        showError(stuMarksError, "Actual final score must be between 0 and 100 (or leave blank).");
        return;
      }
      actualFinal = parsed;
    }

    const duplicate = selfMarksRaw.find(
      (m) => m.subjectName.toLowerCase() === subjectName.toLowerCase() && m.id !== editingSelfMarkId
    );
    if (duplicate) {
      showError(stuMarksError, `"${subjectName}" is already saved. Click Edit to update its marks.`);
      return;
    }

    const wasEditing = Boolean(editingSelfMarkId);
    if (wasEditing) {
      selfMarksRaw = selfMarksRaw.map((m) =>
        m.id === editingSelfMarkId
          ? { ...m, subjectName, attendance, assignment, quiz, midterm, studyHours, actualFinal }
          : m
      );
    } else {
      selfMarksRaw.push({
        id: `self-${Date.now()}`,
        subjectName,
        attendance,
        assignment,
        quiz,
        midterm,
        studyHours,
        actualFinal
      });
    }

    saveSelfMarks(getActiveStudentOwnerKey(), selfMarksRaw);
    resetSelfMarkForm();
    renderStudentDashboard();
    showToast(
      wasEditing
        ? `${subjectName} marks updated!`
        : `${subjectName} saved — grade & risk calculated!`
    );
  });

  [
    stuAttendanceInput,
    stuAssignmentInput,
    stuQuizInput,
    stuMidtermInput,
    stuStudyHoursInput,
    stuActualFinalInput
  ].forEach((input) => input.addEventListener("input", updateStudentMarkPreview));

  stuCancelMarkEditBtn.addEventListener("click", resetSelfMarkForm);

  stuMarksTableBody.addEventListener("click", (event) => {
    const btn = event.target.closest("button[data-self-action]");
    if (!btn) return;
    const { selfAction, id } = btn.dataset;

    if (selfAction === "insight") {
      openSelfMarkModal(id);
    } else if (selfAction === "edit") {
      startEditSelfMark(id);
    } else if (selfAction === "delete") {
      const target = selfMarksRaw.find((m) => m.id === id);
      if (target && confirm(`Remove "${target.subjectName}" from your checked subjects?`)) {
        selfMarksRaw = selfMarksRaw.filter((m) => m.id !== id);
        if (editingSelfMarkId === id) resetSelfMarkForm();
        saveSelfMarks(getActiveStudentOwnerKey(), selfMarksRaw);
        renderStudentDashboard();
        showToast(`${target.subjectName} removed.`);
      }
    }
  });

  // Student Chat (privacy-scoped + self-checked subjects)
  stuChatForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const query = stuChatInput.value.trim();
    if (!query) return;
    appendChatMessage(stuChatLog, "user", query);
    appendChatMessage(
      stuChatLog,
      "bot",
      AIEngine.answerStudentQuery(query, getActiveStudentProfile(), enrichedSelfMarks)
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
        AIEngine.answerStudentQuery(query, getActiveStudentProfile(), enrichedSelfMarks)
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
