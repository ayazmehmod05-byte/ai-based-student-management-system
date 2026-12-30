// UI Controller for AI-Based Student Management System

document.addEventListener("DOMContentLoaded", () => {
  // Train AI Regression Model on historical training dataset
  const aiModel = AIEngine.trainLinearRegression(TRAINING_DATA);

  let students = loadStudents();
  let enrichedStudents = [];
  let clusterGroups = {};
  let editingId = null;

  // DOM References
  const statTotal = document.getElementById("statTotal");
  const statAvgScore = document.getElementById("statAvgScore");
  const statAvgAttendance = document.getElementById("statAvgAttendance");
  const statAtRisk = document.getElementById("statAtRisk");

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
  const formError = document.getElementById("formError");
  const saveBtn = document.getElementById("saveBtn");
  const cancelEditBtn = document.getElementById("cancelEditBtn");

  const searchInput = document.getElementById("searchInput");
  const riskFilter = document.getElementById("riskFilter");
  const studentTableBody = document.getElementById("studentTableBody");
  const emptyState = document.getElementById("emptyState");

  const clusterContainer = document.getElementById("clusterContainer");
  const modelWeightsText = document.getElementById("modelWeightsText");

  const exportCsvBtn = document.getElementById("exportCsvBtn");
  const resetDataBtn = document.getElementById("resetDataBtn");

  // Simulator controls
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

  // Chat controls
  const chatLog = document.getElementById("chatLog");
  const chatForm = document.getElementById("chatForm");
  const chatInput = document.getElementById("chatInput");
  const quickPromptBtns = document.querySelectorAll(".chip-btn");

  // Modal controls
  const insightModal = document.getElementById("insightModal");
  const closeModalBtn = document.getElementById("closeModalBtn");
  const modalTitle = document.getElementById("modalTitle");
  const modalSubtitle = document.getElementById("modalSubtitle");
  const modalScore = document.getElementById("modalScore");
  const modalGrade = document.getElementById("modalGrade");
  const modalCluster = document.getElementById("modalCluster");
  const modalRisk = document.getElementById("modalRisk");
  const modalBars = document.getElementById("modalBars");
  const modalReasons = document.getElementById("modalReasons");
  const modalTips = document.getElementById("modalTips");

  function riskBadgeClass(riskLevel) {
    if (riskLevel === "High Risk") return "badge badge-high";
    if (riskLevel === "Medium Risk") return "badge badge-medium";
    return "badge badge-low";
  }

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function showFormError(message) {
    formError.textContent = message;
    formError.hidden = false;
  }

  function clearFormError() {
    formError.textContent = "";
    formError.hidden = true;
  }

  function resetForm() {
    editingId = null;
    studentForm.reset();
    studentIdInput.value = "";
    studyHoursInput.value = "10";
    attendanceInput.value = "80";
    assignmentInput.value = "75";
    quizInput.value = "72";
    midtermInput.value = "70";
    formHeading.textContent = "Add New Student";
    saveBtn.textContent = "Add Student";
    cancelEditBtn.hidden = true;
    clearFormError();
  }

  function startEdit(studentId) {
    const target = students.find((s) => s.id === studentId);
    if (!target) return;

    editingId = target.id;
    studentIdInput.value = target.id;
    studentNameInput.value = target.name;
    rollNoInput.value = target.rollNo;
    semesterInput.value = target.semester;
    studyHoursInput.value = target.studyHours;
    attendanceInput.value = target.attendance;
    assignmentInput.value = target.assignment;
    quizInput.value = target.quiz;
    midtermInput.value = target.midterm;

    formHeading.textContent = "Edit Student";
    saveBtn.textContent = "Save Changes";
    cancelEditBtn.hidden = false;
    clearFormError();
    studentNameInput.focus();
  }

  function renderStats() {
    const count = enrichedStudents.length;
    statTotal.textContent = count;

    if (count === 0) {
      statAvgScore.textContent = "0%";
      statAvgAttendance.textContent = "0%";
      statAtRisk.textContent = "0";
      return;
    }

    const avgScore =
      enrichedStudents.reduce((sum, s) => sum + s.predictedScore, 0) / count;
    const avgAtt =
      enrichedStudents.reduce((sum, s) => sum + s.attendance, 0) / count;
    const atRisk = enrichedStudents.filter((s) => s.riskLevel === "High Risk").length;

    statAvgScore.textContent = `${avgScore.toFixed(1)}%`;
    statAvgAttendance.textContent = `${avgAtt.toFixed(1)}%`;
    statAtRisk.textContent = atRisk;
  }

  function renderTable() {
    const term = searchInput.value.trim().toLowerCase();
    const filter = riskFilter.value;

    const filtered = enrichedStudents.filter((student) => {
      const matchesSearch =
        !term ||
        student.name.toLowerCase().includes(term) ||
        student.rollNo.toLowerCase().includes(term) ||
        student.semester.toLowerCase().includes(term);
      const matchesRisk = filter === "all" || student.riskLevel === filter;
      return matchesSearch && matchesRisk;
    });

    studentTableBody.innerHTML = "";
    emptyState.hidden = filtered.length > 0;

    filtered.forEach((student) => {
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td><strong>${escapeHtml(student.rollNo)}</strong></td>
        <td>${escapeHtml(student.name)}</td>
        <td>${escapeHtml(student.semester)}</td>
        <td>${student.attendance}%</td>
        <td>${student.assignment}%</td>
        <td>${student.quiz}%</td>
        <td>${student.midterm}%</td>
        <td>${student.studyHours}</td>
        <td><strong>${student.predictedScore}%</strong> <span class="muted">(${student.predictedGrade})</span></td>
        <td><span class="cluster-tag">${escapeHtml(student.cluster)}</span></td>
        <td><span class="${riskBadgeClass(student.riskLevel)}">${escapeHtml(student.riskLevel)}</span></td>
        <td>
          <div class="action-group">
            <button type="button" class="btn btn-sm btn-info-soft" data-action="insight" data-id="${escapeHtml(student.id)}">AI Insight</button>
            <button type="button" class="btn btn-sm btn-secondary" data-action="edit" data-id="${escapeHtml(student.id)}">Edit</button>
            <button type="button" class="btn btn-sm btn-danger-soft" data-action="delete" data-id="${escapeHtml(student.id)}">Delete</button>
          </div>
        </td>
      `;
      studentTableBody.appendChild(tr);
    });
  }

  function renderClusters() {
    const order = ["High Performers", "Steady Learners", "Need Support"];
    clusterContainer.innerHTML = "";

    order.forEach((groupName) => {
      const members = clusterGroups[groupName] || [];
      const memberNames =
        members.length > 0
          ? members.map((m) => m.name.split(" ")[0]).join(", ")
          : "None yet";

      const card = document.createElement("div");
      card.className = "cluster-card";
      card.innerHTML = `
        <div class="cluster-card-title">${escapeHtml(groupName)}</div>
        <div class="cluster-card-count">${members.length}</div>
        <div class="cluster-members">${escapeHtml(memberNames)}</div>
      `;
      clusterContainer.appendChild(card);
    });

    const parts = aiModel.labels.map(
      (label, i) => `${label}: ${aiModel.weights[i].toFixed(2)}`
    );
    modelWeightsText.textContent = `${parts.join("  |  ")}  |  Bias: ${aiModel.bias.toFixed(2)}`;
  }

  function refreshAll() {
    const result = AIEngine.evaluateAllStudents(aiModel, students);
    enrichedStudents = result.enriched;
    clusterGroups = result.clusters;
    renderStats();
    renderTable();
    renderClusters();
  }

  function updateSimulator() {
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

    const pred = AIEngine.predictScore(aiModel, simStudent);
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
    modalSubtitle.textContent = `${student.rollNo} · Semester ${student.semester} · ${student.studyHours} study hrs/week`;
    modalScore.textContent = `${student.predictedScore}%`;
    modalGrade.textContent = student.predictedGrade;
    modalCluster.textContent = student.cluster;
    modalRisk.className = riskBadgeClass(student.riskLevel);
    modalRisk.textContent = student.riskLevel;

    const metrics = [
      { label: "Attendance", value: student.attendance },
      { label: "Assignments", value: student.assignment },
      { label: "Quizzes", value: student.quiz },
      { label: "Midterm", value: student.midterm }
    ];

    modalBars.innerHTML = metrics
      .map(
        (m) => `
        <div class="bar-row">
          <span>${escapeHtml(m.label)}</span>
          <div class="bar-track"><div class="bar-fill" style="width:${m.value}%"></div></div>
          <strong>${m.value}%</strong>
        </div>`
      )
      .join("");

    modalReasons.innerHTML = student.reasons
      .map((reason) => `<li>${escapeHtml(reason)}</li>`)
      .join("");

    modalTips.innerHTML = student.tips
      .map((tip) => `<li>${escapeHtml(tip)}</li>`)
      .join("");

    insightModal.hidden = false;
  }

  function closeInsightModal() {
    insightModal.hidden = true;
  }

  function appendChatMessage(sender, text) {
    const bubble = document.createElement("div");
    bubble.className = `chat-msg ${sender}`;
    bubble.textContent = text;
    chatLog.appendChild(bubble);
    chatLog.scrollTop = chatLog.scrollHeight;
  }

  function handleChatQuery(queryText) {
    const trimmed = queryText.trim();
    if (!trimmed) return;
    appendChatMessage("user", trimmed);
    const reply = AIEngine.answerQuery(trimmed, enrichedStudents);
    appendChatMessage("bot", reply);
    chatInput.value = "";
  }

  function exportCsv() {
    if (enrichedStudents.length === 0) {
      alert("No students available to export.");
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
      "Grade",
      "Cluster",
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
        s.predictedGrade,
        s.cluster,
        s.riskLevel
      ]
        .map((val) => `"${String(val).replace(/"/g, '""')}"`)
        .join(",")
    );

    const csvContent = [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "ai-student-predictions.csv";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  // Event Listeners
  studentForm.addEventListener("submit", (event) => {
    event.preventDefault();
    clearFormError();

    const name = studentNameInput.value.trim();
    const rollNo = rollNoInput.value.trim();
    const semester = semesterInput.value.trim();
    const studyHours = Number(studyHoursInput.value);
    const attendance = Number(attendanceInput.value);
    const assignment = Number(assignmentInput.value);
    const quiz = Number(quizInput.value);
    const midterm = Number(midtermInput.value);

    if (!name || !rollNo || !semester) {
      showFormError("Please enter student name, roll number, and semester.");
      return;
    }

    const scoreFields = [attendance, assignment, quiz, midterm];
    if (scoreFields.some((v) => Number.isNaN(v) || v < 0 || v > 100)) {
      showFormError("Attendance, assignments, quizzes, and midterm must be between 0 and 100.");
      return;
    }

    if (Number.isNaN(studyHours) || studyHours < 0 || studyHours > 60) {
      showFormError("Study hours per week must be between 0 and 60.");
      return;
    }

    const duplicate = students.find(
      (s) => s.rollNo.toLowerCase() === rollNo.toLowerCase() && s.id !== editingId
    );
    if (duplicate) {
      showFormError(`Roll number "${rollNo}" already exists.`);
      return;
    }

    if (editingId) {
      students = students.map((s) =>
        s.id === editingId
          ? { ...s, name, rollNo, semester, studyHours, attendance, assignment, quiz, midterm }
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
        studyHours
      });
    }

    saveStudents(students);
    resetForm();
    refreshAll();
  });

  cancelEditBtn.addEventListener("click", resetForm);

  searchInput.addEventListener("input", renderTable);
  riskFilter.addEventListener("change", renderTable);

  studentTableBody.addEventListener("click", (event) => {
    const btn = event.target.closest("button[data-action]");
    if (!btn) return;
    const { action, id } = btn.dataset;

    if (action === "insight") {
      openInsightModal(id);
    } else if (action === "edit") {
      startEdit(id);
    } else if (action === "delete") {
      const target = students.find((s) => s.id === id);
      if (target && confirm(`Delete student "${target.name}"?`)) {
        students = students.filter((s) => s.id !== id);
        if (editingId === id) resetForm();
        saveStudents(students);
        refreshAll();
      }
    }
  });

  [simAttendance, simAssignment, simQuiz, simMidterm, simHours].forEach((slider) => {
    slider.addEventListener("input", updateSimulator);
  });

  chatForm.addEventListener("submit", (event) => {
    event.preventDefault();
    handleChatQuery(chatInput.value);
  });

  quickPromptBtns.forEach((btn) => {
    btn.addEventListener("click", () => handleChatQuery(btn.dataset.query));
  });

  closeModalBtn.addEventListener("click", closeInsightModal);
  insightModal.addEventListener("click", (event) => {
    if (event.target === insightModal) closeInsightModal();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !insightModal.hidden) closeInsightModal();
  });

  exportCsvBtn.addEventListener("click", exportCsv);

  resetDataBtn.addEventListener("click", () => {
    if (confirm("Reset roster back to the 8 default sample students?")) {
      students = resetStudentsToDefault();
      resetForm();
      refreshAll();
    }
  });

  // Initial render
  refreshAll();
  updateSimulator();
  appendChatMessage(
    "bot",
    "Assalam-o-Alaikum! I am your AI Study Assistant. Ask me 'Who is at risk?', 'Top student?', 'Class average?', or type any student's name."
  );
});
