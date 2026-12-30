// Intelligent Analytics Engine (real-time, zero hardcoded sample data)
// 1. Adaptive Linear Regression (Gradient Descent) -> trains live on real labeled records
// 2. Rule-Based Expert System -> risk detection & personalized study recommendations
// 3. K-Means Clustering (k = 3) -> automatic performance grouping
// 4. Role-Aware Smart Assistant -> Teacher (class view) & Student (personal view)

const AIEngine = (() => {
  const FEATURE_LABELS = ["Attendance", "Assignments", "Quizzes", "Midterm", "Study Hours"];
  const MIN_LABELED_FOR_TRAINING = 3;

  // Transparent academic baseline weights used before 3 real records have an Actual Final Score.
  const BASELINE_WEIGHTS = [0.18, 0.22, 0.18, 0.34, 0.08];
  const BASELINE_BIAS = 0.0;

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  function normalizeFeatures(record) {
    return [
      clamp(Number(record.attendance) || 0, 0, 100) / 100,
      clamp(Number(record.assignment) || 0, 0, 100) / 100,
      clamp(Number(record.quiz) || 0, 0, 100) / 100,
      clamp(Number(record.midterm) || 0, 0, 100) / 100,
      clamp(Number(record.studyHours) || 0, 0, 40) / 20
    ];
  }

  // -------------------------------------------------------
  // 1. Real-Time Adaptive Linear Regression
  // -------------------------------------------------------
  function trainModel(students, learningRate = 0.1, epochs = 1400) {
    const labeled = students.filter(
      (s) =>
        s.actualFinal !== null &&
        s.actualFinal !== undefined &&
        s.actualFinal !== "" &&
        !Number.isNaN(Number(s.actualFinal))
    );

    if (labeled.length < MIN_LABELED_FOR_TRAINING) {
      return {
        mode: "baseline",
        trainedOn: labeled.length,
        minRequired: MIN_LABELED_FOR_TRAINING,
        weights: [...BASELINE_WEIGHTS],
        bias: BASELINE_BIAS,
        labels: FEATURE_LABELS
      };
    }

    const numFeatures = FEATURE_LABELS.length;
    const weights = [...BASELINE_WEIGHTS];
    let bias = BASELINE_BIAS;
    const n = labeled.length;

    const xs = labeled.map(normalizeFeatures);
    const ys = labeled.map((row) => clamp(Number(row.actualFinal), 0, 100) / 100);

    for (let epoch = 0; epoch < epochs; epoch++) {
      const gradW = new Array(numFeatures).fill(0);
      let gradB = 0;

      for (let i = 0; i < n; i++) {
        let prediction = bias;
        for (let j = 0; j < numFeatures; j++) {
          prediction += weights[j] * xs[i][j];
        }
        const error = prediction - ys[i];
        for (let j = 0; j < numFeatures; j++) {
          gradW[j] += error * xs[i][j];
        }
        gradB += error;
      }

      for (let j = 0; j < numFeatures; j++) {
        weights[j] -= learningRate * (gradW[j] / n);
      }
      bias -= learningRate * (gradB / n);
    }

    let absErrorSum = 0;
    for (let i = 0; i < n; i++) {
      let pred = bias;
      for (let j = 0; j < numFeatures; j++) {
        pred += weights[j] * xs[i][j];
      }
      absErrorSum += Math.abs(clamp(pred * 100, 0, 100) - ys[i] * 100);
    }

    return {
      mode: "live",
      trainedOn: n,
      minRequired: MIN_LABELED_FOR_TRAINING,
      mae: Math.round((absErrorSum / n) * 10) / 10,
      weights,
      bias,
      labels: FEATURE_LABELS
    };
  }

  function predictScore(model, student) {
    const x = normalizeFeatures(student);
    let score = model.bias;
    for (let j = 0; j < x.length; j++) {
      score += model.weights[j] * x[j];
    }
    return Math.round(clamp(score * 100, 0, 100) * 10) / 10;
  }

  function getLetterGrade(score) {
    if (score >= 85) return "A+";
    if (score >= 80) return "A";
    if (score >= 75) return "B+";
    if (score >= 70) return "B";
    if (score >= 60) return "C";
    if (score >= 50) return "D";
    return "F";
  }

  // -------------------------------------------------------
  // 2. Rule-Based Expert System: Risk & Study Recommendations
  // -------------------------------------------------------
  function analyzeRiskAndTips(student, referenceScore) {
    const reasons = [];
    const tips = [];
    let riskPoints = 0;

    if (student.attendance < 65) {
      riskPoints += 35;
      reasons.push(`Critical attendance (${student.attendance}%): below 65% threshold.`);
      tips.push("Attend upcoming classes regularly to reach at least 75% attendance.");
    } else if (student.attendance < 75) {
      riskPoints += 18;
      reasons.push(`Borderline attendance (${student.attendance}%): close to minimum requirement.`);
      tips.push("Aim for at least 85% attendance over the next few weeks.");
    }

    if (student.midterm < 50) {
      riskPoints += 30;
      reasons.push(`Low midterm score (${student.midterm}%): needs urgent concept recovery.`);
      tips.push("Review midterm mistakes carefully and practice past exam papers.");
    } else if (student.midterm < 65) {
      riskPoints += 15;
      reasons.push(`Moderate midterm score (${student.midterm}%): can improve exam readiness.`);
      tips.push("Practice timed mock tests before the final exam.");
    }

    if (student.assignment < 55) {
      riskPoints += 15;
      reasons.push(`Weak assignment performance (${student.assignment}%).`);
      tips.push("Start assignments early and verify all rubric points before submitting.");
    } else if (student.assignment < 70) {
      riskPoints += 8;
      tips.push("Focus on clearer reasoning and completeness in upcoming assignments.");
    }

    if (student.quiz < 55) {
      riskPoints += 15;
      reasons.push(`Low quiz scores (${student.quiz}%): inconsistent weekly revision.`);
      tips.push("Spend 20 minutes reviewing notes after each lecture for weekly quizzes.");
    } else if (student.quiz < 70) {
      riskPoints += 7;
      tips.push("Revise lecture slides one day before each quiz.");
    }

    if (student.studyHours < 5) {
      riskPoints += 15;
      reasons.push(`Low self-study time (${student.studyHours} hrs/week).`);
      tips.push("Increase focused self-study to at least 8–10 hours per week.");
    } else if (student.studyHours < 8) {
      riskPoints += 6;
      tips.push("Add 2 extra focused study hours each week on weaker topics.");
    }

    if (referenceScore < 50) {
      riskPoints += 25;
      reasons.push(`Estimated final score (${referenceScore}%) is in the failing range.`);
    } else if (referenceScore < 65) {
      riskPoints += 12;
      reasons.push(`Estimated final score (${referenceScore}%) needs improvement for a safer grade.`);
    }

    const riskScore = clamp(riskPoints, 0, 100);
    let riskLevel = "Low Risk";
    if (riskScore >= 45 || referenceScore < 52 || student.attendance < 60) {
      riskLevel = "High Risk";
    } else if (riskScore >= 20 || referenceScore < 68) {
      riskLevel = "Medium Risk";
    }

    if (reasons.length === 0) {
      reasons.push("All academic indicators (attendance, assessments, and study hours) are healthy.");
    }

    if (tips.length === 0) {
      tips.push("Maintain this study routine and keep revising consistently before finals.");
      tips.push("Challenge yourself with practice problems to stay at the top of the class.");
    }

    return { riskLevel, riskScore, reasons, tips };
  }

  // -------------------------------------------------------
  // 3. Unsupervised Learning: K-Means Clustering (k = 3)
  // -------------------------------------------------------
  function euclideanDistance(a, b) {
    let sum = 0;
    for (let i = 0; i < a.length; i++) {
      const diff = a[i] - b[i];
      sum += diff * diff;
    }
    return Math.sqrt(sum);
  }

  function avgVectorValue(vec) {
    let sum = 0;
    for (let i = 0; i < vec.length; i++) {
      sum += vec[i];
    }
    return sum / vec.length;
  }

  function runKMeansClustering(students, k = 3, maxIterations = 25) {
    const labels = new Map();
    const groups = {
      "High Performers": [],
      "Steady Learners": [],
      "Need Support": []
    };

    if (students.length === 0) {
      return { labels, groups };
    }

    const vectors = students.map((student) => ({
      id: student.id,
      vec: normalizeFeatures(student)
    }));

    if (students.length < k) {
      students.forEach((student) => {
        const simpleAvg =
          (student.attendance + student.assignment + student.quiz + student.midterm) / 4;
        const name =
          simpleAvg >= 80 ? "High Performers" : simpleAvg >= 60 ? "Steady Learners" : "Need Support";
        labels.set(student.id, name);
        groups[name].push(student);
      });
      return { labels, groups };
    }

    const sorted = [...vectors].sort((a, b) => avgVectorValue(a.vec) - avgVectorValue(b.vec));
    const centroids = [
      [...sorted[0].vec],
      [...sorted[Math.floor(sorted.length / 2)].vec],
      [...sorted[sorted.length - 1].vec]
    ];

    const assignments = new Array(vectors.length).fill(0);

    for (let iter = 0; iter < maxIterations; iter++) {
      let changed = false;

      for (let i = 0; i < vectors.length; i++) {
        let bestCluster = 0;
        let bestDist = Infinity;
        for (let c = 0; c < k; c++) {
          const dist = euclideanDistance(vectors[i].vec, centroids[c]);
          if (dist < bestDist) {
            bestDist = dist;
            bestCluster = c;
          }
        }
        if (assignments[i] !== bestCluster) {
          assignments[i] = bestCluster;
          changed = true;
        }
      }

      const dim = vectors[0].vec.length;
      const sums = Array.from({ length: k }, () => new Array(dim).fill(0));
      const counts = new Array(k).fill(0);

      for (let i = 0; i < vectors.length; i++) {
        const c = assignments[i];
        counts[c]++;
        for (let d = 0; d < dim; d++) {
          sums[c][d] += vectors[i].vec[d];
        }
      }

      for (let c = 0; c < k; c++) {
        if (counts[c] > 0) {
          for (let d = 0; d < dim; d++) {
            centroids[c][d] = sums[c][d] / counts[c];
          }
        }
      }

      if (!changed) break;
    }

    const ranked = [0, 1, 2].sort(
      (a, b) => avgVectorValue(centroids[a]) - avgVectorValue(centroids[b])
    );
    const clusterNames = {};
    clusterNames[ranked[0]] = "Need Support";
    clusterNames[ranked[1]] = "Steady Learners";
    clusterNames[ranked[2]] = "High Performers";

    students.forEach((student, idx) => {
      const label = clusterNames[assignments[idx]];
      labels.set(student.id, label);
      groups[label].push(student);
    });

    return { labels, groups };
  }

  // -------------------------------------------------------
  // Full Real-Time Evaluation
  // -------------------------------------------------------
  function evaluateAllStudents(students) {
    const model = trainModel(students);
    const clustering = runKMeansClustering(students, 3);

    const enriched = students.map((student) => {
      const predictedScore = predictScore(model, student);
      const hasActual =
        student.actualFinal !== null &&
        student.actualFinal !== undefined &&
        student.actualFinal !== "" &&
        !Number.isNaN(Number(student.actualFinal));
      const actualScore = hasActual ? clamp(Number(student.actualFinal), 0, 100) : null;
      const effectiveScore = hasActual ? actualScore : predictedScore;
      const grade = getLetterGrade(effectiveScore);
      const predictedGrade = getLetterGrade(predictedScore);
      const analysis = analyzeRiskAndTips(student, effectiveScore);
      const cluster = clustering.labels.get(student.id) || "Steady Learners";

      return {
        ...student,
        predictedScore,
        predictedGrade,
        actualScore,
        effectiveScore,
        grade,
        riskLevel: analysis.riskLevel,
        riskScore: analysis.riskScore,
        reasons: analysis.reasons,
        tips: analysis.tips,
        cluster
      };
    });

    return { model, enriched, clusters: clustering.groups };
  }

  function formatStudentSummary(s) {
    const scoreLine =
      s.actualScore !== null
        ? `Actual Final: ${s.actualScore}% (${s.grade}) | Predicted: ${s.predictedScore}%`
        : `Predicted Final: ${s.predictedScore}% (${s.predictedGrade})`;
    return (
      `${s.name} (${s.rollNo}) — Sem ${s.semester}\n` +
      `${scoreLine}\n` +
      `Attendance: ${s.attendance}% | Midterm: ${s.midterm}% | Study: ${s.studyHours} hrs/wk\n` +
      `Risk: ${s.riskLevel} | Group: ${s.cluster}\n` +
      `Next Tip: ${s.tips[0]}`
    );
  }

  // -------------------------------------------------------
  // 4A. Teacher Smart Assistant (Full Class)
  // -------------------------------------------------------
  function answerTeacherQuery(rawQuery, enrichedStudents, model, sessionInfo = null) {
    const query = rawQuery.trim().toLowerCase();
    if (!query) {
      return "Please enter a question — e.g. 'Who is at risk?', 'Top student?', 'Class average?', or a student's name.";
    }

    if (query.includes("subject") || query.includes("teacher")) {
      if (sessionInfo && sessionInfo.subject) {
        return `Active session: ${sessionInfo.name} — Subject: ${sessionInfo.subject}.`;
      }
      return "No specific subject is attached to this demo session.";
    }

    if (enrichedStudents.length === 0) {
      return "No student records have been added yet. Add a student in 'Overview & Roster' to see live analytics here.";
    }

    const matchedStudent = enrichedStudents.find((s) => {
      const fullName = s.name.toLowerCase();
      const firstName = fullName.split(/\s+/)[0];
      const roll = s.rollNo.toLowerCase();
      return (
        query.includes(fullName) ||
        query.includes(roll) ||
        (firstName.length >= 2 && new RegExp(`\\b${firstName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`).test(query))
      );
    });
    if (matchedStudent && !query.includes("all students")) {
      return formatStudentSummary(matchedStudent);
    }

    if (query.includes("semester") || query.includes("sem ")) {
      const semMatches = enrichedStudents.filter(
        (s) => s.semester && query.includes(s.semester.toLowerCase())
      );
      if (semMatches.length > 0) {
        const lines = semMatches.map(
          (s) => `- ${s.name} (${s.rollNo}): ${s.effectiveScore}% (${s.riskLevel})`
        );
        return `Students in matching semester (${semMatches.length}):\n${lines.join("\n")}`;
      }
    }

    if (query.includes("at risk") || query.includes("risk") || query.includes("weak") || query.includes("danger")) {
      const highRisk = enrichedStudents.filter((s) => s.riskLevel === "High Risk");
      const medRisk = enrichedStudents.filter((s) => s.riskLevel === "Medium Risk");
      if (highRisk.length === 0 && medRisk.length === 0) {
        return `All ${enrichedStudents.length} student(s) are currently Low Risk.`;
      }
      const parts = [];
      if (highRisk.length > 0) {
        parts.push(
          `High Risk (${highRisk.length}):\n` +
            highRisk.map((s) => `- ${s.name} (${s.effectiveScore}%, Att: ${s.attendance}%)`).join("\n")
        );
      }
      if (medRisk.length > 0) {
        parts.push(
          `Medium Risk (${medRisk.length}):\n` +
            medRisk.map((s) => `- ${s.name} (${s.effectiveScore}%, Att: ${s.attendance}%)`).join("\n")
        );
      }
      return parts.join("\n\n");
    }

    if (query.includes("pass") || query.includes("fail")) {
      const passed = enrichedStudents.filter((s) => s.effectiveScore >= 50);
      const failed = enrichedStudents.filter((s) => s.effectiveScore < 50);
      const pct = ((passed.length / enrichedStudents.length) * 100).toFixed(1);
      let msg = `Pass / Fail Status (${enrichedStudents.length} students):\n- Passing (>=50%): ${passed.length} (${pct}%)\n- Failing (<50%): ${failed.length}`;
      if (failed.length > 0) {
        msg += `\nNeeds support: ${failed.map((s) => s.name).join(", ")}`;
      }
      return msg;
    }

    if (query.includes("lowest") || query.includes("worst") || query.includes("bottom")) {
      const sorted = [...enrichedStudents].sort((a, b) => a.effectiveScore - b.effectiveScore);
      const bottom = sorted.slice(0, Math.min(3, sorted.length));
      return (
        "Lowest Scoring Students:\n" +
        bottom.map((s, i) => `${i + 1}. ${s.name} — ${s.effectiveScore}% (${s.riskLevel})`).join("\n")
      );
    }

    if (
      query.includes("top") ||
      query.includes("best") ||
      query.includes("highest") ||
      query.includes("first") ||
      query.includes("leader")
    ) {
      const sorted = [...enrichedStudents].sort((a, b) => b.effectiveScore - a.effectiveScore);
      const top = sorted.slice(0, Math.min(3, sorted.length));
      return (
        "Top Performers:\n" +
        top.map((s, i) => `${i + 1}. ${s.name} — ${s.effectiveScore}% (${s.grade})`).join("\n")
      );
    }

    if (query.includes("how many") || query.includes("total") || query.includes("count") || query.includes("all students")) {
      const list = enrichedStudents
        .slice(0, 10)
        .map((s) => `- ${s.name} (${s.rollNo}): ${s.effectiveScore}%`)
        .join("\n");
      const extra =
        enrichedStudents.length > 10 ? `\n...and ${enrichedStudents.length - 10} more.` : "";
      return `Total Students: ${enrichedStudents.length}\n${list}${extra}`;
    }

    if (
      query.includes("average") ||
      query.includes("avg") ||
      query.includes("stat") ||
      query.includes("summary") ||
      query.includes("overview")
    ) {
      const n = enrichedStudents.length;
      const avgScore = enrichedStudents.reduce((sum, s) => sum + s.effectiveScore, 0) / n;
      const avgAtt = enrichedStudents.reduce((sum, s) => sum + s.attendance, 0) / n;
      const avgHrs = enrichedStudents.reduce((sum, s) => sum + s.studyHours, 0) / n;
      const highCount = enrichedStudents.filter((s) => s.riskLevel === "High Risk").length;
      return (
        `Live Class Summary (${n} students):\n` +
        `- Avg Score: ${avgScore.toFixed(1)}%\n` +
        `- Avg Attendance: ${avgAtt.toFixed(1)}%\n` +
        `- Avg Study Time: ${avgHrs.toFixed(1)} hrs/week\n` +
        `- High-Risk Count: ${highCount}`
      );
    }

    if (query.includes("cluster") || query.includes("group")) {
      const counts = { "High Performers": 0, "Steady Learners": 0, "Need Support": 0 };
      enrichedStudents.forEach((s) => {
        counts[s.cluster] = (counts[s.cluster] || 0) + 1;
      });
      return (
        `Performance Groups (K-Means, k = 3):\n` +
        `- High Performers: ${counts["High Performers"]}\n` +
        `- Steady Learners: ${counts["Steady Learners"]}\n` +
        `- Need Support: ${counts["Need Support"]}`
      );
    }

    if (query.includes("model") || query.includes("weight") || query.includes("predict") || query.includes("train")) {
      if (model.mode === "live") {
        return (
          `Live Regression Model is ACTIVE!\n` +
          `Trained on ${model.trainedOn} real student record(s) (MAE: ±${model.mae}%).\n` +
          `The model retrains automatically whenever labeled final scores change.`
        );
      }
      return (
        `Using balanced baseline weights (${model.trainedOn}/${model.minRequired} actual final scores entered).\n` +
        `Add optional 'Actual Final Score' for ${model.minRequired}+ students to activate live retraining.`
      );
    }

    if (query.includes("help") || query.includes("hi") || query.includes("hello") || query.includes("salam")) {
      return (
        `Hello! Analyzing ${enrichedStudents.length} student(s). Ask:\n` +
        "- 'Who is at risk?' / 'Top student?' / 'Lowest?'\n" +
        "- 'Pass fail status' / 'Class average?'\n" +
        "- 'Model status' or any student's name/roll no."
      );
    }

    return (
      "I couldn't match that query. Try: 'Who is at risk?', 'Top student?', 'Pass fail', 'Class average?', 'Model status', or a student's name."
    );
  }

  // -------------------------------------------------------
  // 4B. Student Personal Study Assistant (Privacy-Scoped)
  // -------------------------------------------------------
  function answerStudentQuery(rawQuery, studentProfile, selfMarks = []) {
    const query = rawQuery.trim().toLowerCase();
    if (!query) {
      return "Ask me about your score, attendance, risk status, study plan, or any subject you checked in 'Marks & Grades'!";
    }

    // Check if the student asked about one of their self-checked subjects by name
    const matchedSubject = selfMarks.find((entry) =>
      query.includes(entry.subjectName.toLowerCase())
    );
    if (matchedSubject) {
      const label = matchedSubject.actualScore !== null ? "Actual Final" : "Estimated Final";
      return (
        `${matchedSubject.subjectName} (Self-Check):\n` +
        `${label}: ${matchedSubject.effectiveScore}% (Grade ${matchedSubject.grade})\n` +
        `Att: ${matchedSubject.attendance}% | Assign: ${matchedSubject.assignment}% | Quiz: ${matchedSubject.quiz}% | Mid: ${matchedSubject.midterm}%\n` +
        `Risk: ${matchedSubject.riskLevel}\n` +
        `Next Tip: ${matchedSubject.tips[0]}`
      );
    }

    // Summary of all self-checked subjects
    if (query.includes("subject") || query.includes("marks") || query.includes("my check")) {
      if (selfMarks.length === 0) {
        return "You haven't checked any subject marks yet. Open the 'Marks & Grades' tab to enter your marks and calculate your grade!";
      }
      const lines = selfMarks.map(
        (m) => `- ${m.subjectName}: ${m.effectiveScore}% (${m.grade}) — ${m.riskLevel}`
      );
      const avg =
        selfMarks.reduce((sum, m) => sum + m.effectiveScore, 0) / selfMarks.length;
      return `Your Checked Subjects (${selfMarks.length}):\n${lines.join("\n")}\n\nOverall Avg: ${avg.toFixed(1)}% (${getLetterGrade(avg)})`;
    }

    if (!studentProfile) {
      if (selfMarks.length > 0) {
        const avg =
          selfMarks.reduce((sum, m) => sum + m.effectiveScore, 0) / selfMarks.length;
        if (query.includes("score") || query.includes("grade") || query.includes("result") || query.includes("final")) {
          const lines = selfMarks.map((m) => `- ${m.subjectName}: ${m.effectiveScore}% (${m.grade})`);
          return `From your saved self-checks:\n${lines.join("\n")}\nAverage: ${avg.toFixed(1)}% (${getLetterGrade(avg)})`;
        }
        if (query.includes("risk") || query.includes("status") || query.includes("safe") || query.includes("fail")) {
          const atRisk = selfMarks.filter((m) => m.riskLevel === "High Risk");
          return atRisk.length > 0
            ? `High Risk subjects (${atRisk.length}): ${atRisk.map((m) => m.subjectName).join(", ")}. Focus on attendance and midterm revision.`
            : "None of your checked subjects are currently High Risk.";
        }
        if (query.includes("tip") || query.includes("plan") || query.includes("improve") || query.includes("weak") || query.includes("advice")) {
          const weakest = [...selfMarks].sort((a, b) => a.effectiveScore - b.effectiveScore)[0];
          return `Focus first on ${weakest.subjectName} (${weakest.effectiveScore}%):\n` + weakest.tips.map((t, i) => `${i + 1}. ${t}`).join("\n");
        }
      }
      return (
        "No official teacher record is linked to your Roll Number yet.\n" +
        "Open the 'Marks & Grades' tab to enter your subject marks and get your instant grade, risk check, and study plan!"
      );
    }

    if (query.includes("score") || query.includes("grade") || query.includes("result") || query.includes("final")) {
      const label = studentProfile.actualScore !== null ? "Actual Final" : "Estimated Final";
      return `${label}: ${studentProfile.effectiveScore}% (Grade ${studentProfile.grade}).\nAttendance: ${studentProfile.attendance}% | Midterm: ${studentProfile.midterm}%.`;
    }

    if (query.includes("risk") || query.includes("status") || query.includes("safe") || query.includes("fail")) {
      return `Your Risk Status: ${studentProfile.riskLevel}\nReason: ${studentProfile.reasons[0]}`;
    }

    if (query.includes("attendance")) {
      return `Your Attendance: ${studentProfile.attendance}%.\n${
        studentProfile.attendance >= 75
          ? "Great job staying above the 75% requirement!"
          : "Try to attend all upcoming classes to reach at least 75% attendance."
      }`;
    }

    if (query.includes("tip") || query.includes("plan") || query.includes("improve") || query.includes("weak") || query.includes("advice")) {
      return "Your Personalized Study Plan:\n" + studentProfile.tips.map((t, i) => `${i + 1}. ${t}`).join("\n");
    }

    if (query.includes("help") || query.includes("hi") || query.includes("hello") || query.includes("salam")) {
      return (
        "Hi! I'm your personal Study Assistant. Ask:\n" +
        "- 'My score and grade?'\n" +
        "- 'My subjects' (for your self-checked marks)\n" +
        "- 'My risk status?'\n" +
        "- 'My attendance?'\n" +
        "- 'Study plan'"
      );
    }

    return "Try asking: 'My score?', 'My subjects', 'My risk status?', 'My attendance?', or 'Study plan'.";
  }

  return {
    trainModel,
    predictScore,
    getLetterGrade,
    analyzeRiskAndTips,
    runKMeansClustering,
    evaluateAllStudents,
    answerTeacherQuery,
    answerStudentQuery
  };
})();
