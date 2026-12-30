// UI Controller for Student Management System (100% real-time, zero sample data)

document.addEventListener("DOMContentLoaded", () => {
  let students = loadStudents();
  let currentModel = null;
  let enrichedStudents = [];
  let clusterGroups = {};
  let editingId = null;
  let toastTimer = null;

  // DOM References
  const statTotal = document.getElementById("statTotal");
  const statAvgScore = document.getElementById("statAvgScore");
  const statAvgNote = document.getElementById("statAvgNote");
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

  const clusterContainer = document.getElementById("clusterContainer");
  const modelStatusTag = document.getElementById("modelStatusTag");
  const modelWeightsText = document.getElementById("modelWeightsText");

  const exportCsvBtn = document.getElementById("exportCsvBtn");
  const clearDataBtn = document.getElementById("clearDataBtn");

  // Simulator controls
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

  function showToast(message) {
    toast.textContent = message;
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.hidden = true;
    }, 2800);
  }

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

  function resetForm() {
    editingId = null;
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
    clearFormError();
    updateLiveFormPreview();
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
    actualFinalInput.value =
      target.actualFinal !== null && target.actualFinal !== undefined ? target.actualFinal : "";

    formHeading.textContent = "Edit Student";
    saveBtn.textContent = "Save Changes";
    cancelEditBtn.hidden = false;
    clearFormError();
    updateLiveFormPreview();
    studentNameInput.focus();
  }

  function renderStats() {
    const count = enrichedStudents.length;
    statTotal.textContent = count;

    if (count === 0) {
      statAvgScore.textContent = "—";
      statAvgNote.textContent = "Add records to compute";
      statAvgAttendance.textContent = "—";
      statAtRisk.textContent = "0";
      return;
    }

    const avgScore =
      enrichedStudents.reduce((sum, s) => sum + s.effectiveScore, 0) / count;
    const avgAtt =
      enrichedStudents.reduce((sum, s) => sum + s.attendance, 0) / count;
    const atRisk = enrichedStudents.filter((s) => s.riskLevel === "High Risk").length;

    statAvgScore.textContent = `${avgScore.toFixed(1)}%`;
    statAvgNote.textContent =
      currentModel.mode === "live"
        ? `Live model (${currentModel.trainedOn} labeled)`
        : "Using live records";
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

    if (enrichedStudents.length === 0) {
      emptyState.hidden = false;
      emptyTitle.textContent = "No student records yet";
      emptyDesc.textContent =
        'Add your first real student using the form above. Stats, groups, predictions, and assistant replies update in real time.';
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
        <td>${student.assignment}%</td>
        <td>${student.quiz}%</td>
        <td>${student.midterm}%</td>
        <td>${student.studyHours}</td>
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

  function updateSimulator() {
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

  function refreshAll() {
    const result = AIEngine.evaluateAllStudents(students);
    currentModel = result.model;
    enrichedStudents = result.enriched;
    clusterGroups = result.clusters;
    renderStats();
    renderTable();
    renderClustersAndModel();
    updateSimulator();
    updateLiveFormPreview();
  }

  function openInsightModal(studentId) {
    const student = enrichedStudents.find((s) => s.id === studentId);
    if (!student) return;

    modalTitle.textContent = student.name;
    modalSubtitle.textContent = `${student.rollNo} · Semester ${student.semester} · ${student.studyHours} study hrs/week`;
    modalScoreLabel.textContent =
      student.actualScore !== null ? "Actual Final" : "Estimated Final";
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
    const reply = AIEngine.answerQuery(trimmed, enrichedStudents, currentModel);
    appendChatMessage("bot", reply);
    chatInput.value = "";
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
        .map((val) => `"${String(val).replace(/"/g, '""')}"`)
        .join(",")
    );

    const csvContent = [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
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
    const actualRaw = actualFinalInput.value.trim();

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

    let actualFinal = null;
    if (actualRaw !== "") {
      const parsed = Number(actualRaw);
      if (Number.isNaN(parsed) || parsed < 0 || parsed > 100) {
        showFormError("Actual final score must be between 0 and 100 (or leave blank).");
        return;
      }
      actualFinal = parsed;
    }

    const duplicate = students.find(
      (s) => s.rollNo.toLowerCase() === rollNo.toLowerCase() && s.id !== editingId
    );
    if (duplicate) {
      showFormError(`Roll number "${rollNo}" already exists.`);
      return;
    }

    const wasEditing = Boolean(editingId);
    if (wasEditing) {
      students = students.map((s) =>
        s.id === editingId
          ? { ...s, name, rollNo, semester, studyHours, attendance, assignment, quiz, midterm, actualFinal }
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
    resetForm();
    refreshAll();
    showToast(
      wasEditing
        ? `${name} updated — live stats & predictions refreshed.`
        : `${name} added — live stats, groups & assistant updated.`
    );
  });

  [attendanceInput, assignmentInput, quizInput, midtermInput, studyHoursInput, actualFinalInput].forEach(
    (input) => input.addEventListener("input", updateLiveFormPreview)
  );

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
        showToast(`${target.name} removed — analytics updated.`);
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

  clearDataBtn.addEventListener("click", () => {
    if (students.length === 0) {
      showToast("Roster is already empty.");
      return;
    }
    if (confirm("Delete all student records from this browser? This cannot be undone.")) {
      students = clearAllStudents();
      resetForm();
      refreshAll();
      showToast("All student records cleared.");
    }
  });

  // Initial real-time render
  refreshAll();
  appendChatMessage(
    "bot",
    students.length === 0
      ? "Welcome! No records are loaded yet. Add your first real student above and ask me anything about your class data."
      : `Welcome back! I am currently analyzing ${students.length} live student record(s). Ask about risk, top/lowest scores, pass/fail status, or any student's name.`
  );
});
