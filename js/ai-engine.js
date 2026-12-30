// Intelligent Analytics Engine (real-time, zero hardcoded sample data)
// 1. Adaptive Linear Regression (Gradient Descent) -> trains live on your real labeled records
// 2. Rule-Based Expert System -> risk detection & personalized study recommendations
// 3. K-Means Clustering (k = 3) -> automatic performance grouping
// 4. Intent-Based Smart Assistant -> natural-language Q&A over live student records

const AIEngine = (() => {
  const FEATURE_LABELS = ["Attendance", "Assignments", "Quizzes", "Midterm", "Study Hours"];
  const MIN_LABELED_FOR_TRAINING = 3;

  // Transparent academic baseline weights used before 3 real records have an Actual Final Score.
  // Study Hours weight operates on studyHours / 20 scale (e.g. 20 hrs -> full bonus).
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

    // Compute Mean Absolute Error (MAE) on the real labeled records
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
  // Full Real-Time Class Evaluation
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

  // -------------------------------------------------------
  // 4. Smart Assistant (Intent-Based NLP on Live Records)
  // -------------------------------------------------------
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

  function answerQuery(rawQuery, enrichedStudents, model) {
    const query = rawQuery.trim().toLowerCase();
    if (!query) {
      return "Please enter a question — for example: 'Who is at risk?', 'Top student?', 'Class average?', or a student's name.";
    }

    if (enrichedStudents.length === 0) {
      return "No student records have been added yet. Add your first real student in the form above, and I will analyze their data immediately!";
    }

    // 1. Direct lookup by full name, first name, or roll number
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

    // 2. Semester filter lookup
    if (query.includes("semester") || query.includes("sem ")) {
      const semMatches = enrichedStudents.filter((s) => {
        const sem = s.semester.toLowerCase();
        return sem && query.includes(sem);
      });
      if (semMatches.length > 0) {
        const lines = semMatches.map(
          (s) => `- ${s.name} (${s.rollNo}): ${s.effectiveScore}% (${s.riskLevel})`
        );
        return `Students in matching semester (${semMatches.length}):\n${lines.join("\n")}`;
      }
    }

    // 3. Risk query
    if (
      query.includes("at risk") ||
      query.includes("risk") ||
      query.includes("weak") ||
      query.includes("danger")
    ) {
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

    // 4. Pass / Fail count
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

    // 5. Lowest performer
    if (query.includes("lowest") || query.includes("worst") || query.includes("bottom")) {
      const sorted = [...enrichedStudents].sort((a, b) => a.effectiveScore - b.effectiveScore);
      const bottom = sorted.slice(0, Math.min(3, sorted.length));
      return (
        `Lowest Scoring Students:\n` +
        bottom.map((s, i) => `${i + 1}. ${s.name} — ${s.effectiveScore}% (${s.riskLevel})`).join("\n")
      );
    }

    // 6. Top performers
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
        `Top Performers:\n` +
        top.map((s, i) => `${i + 1}. ${s.name} — ${s.effectiveScore}% (${s.grade})`).join("\n")
      );
    }

    // 7. Total count / all students
    if (query.includes("how many") || query.includes("total") || query.includes("count") || query.includes("all students")) {
      const list = enrichedStudents
        .slice(0, 10)
        .map((s) => `- ${s.name} (${s.rollNo}): ${s.effectiveScore}%`)
        .join("\n");
      const extra =
        enrichedStudents.length > 10 ? `\n...and ${enrichedStudents.length - 10} more.` : "";
      return `Total Students: ${enrichedStudents.length}\n${list}${extra}`;
    }

    // 8. Class average / overview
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

    // 9. Clusters / groups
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

    // 10. Model / prediction info
    if (query.includes("model") || query.includes("weight") || query.includes("predict") || query.includes("train")) {
      if (model.mode === "live") {
        return (
          `Live Regression Model is ACTIVE!\n` +
          `Trained on ${model.trainedOn} of your real student records (MAE: ±${model.mae}%).\n` +
          `Every time you add/edit a student with an Actual Final Score, the model retrains automatically.`
        );
      }
      return (
        `Currently using balanced baseline weights (${model.trainedOn}/${model.minRequired} actual final scores recorded).\n` +
        `Tip: Enter the optional 'Actual Final Score' for at least ${model.minRequired} real students and the model will automatically train live on your own class data!`
      );
    }

    // 11. Study tips / help
    if (query.includes("tip") || query.includes("advice") || query.includes("improve") || query.includes("attendance")) {
      return (
        "Quick Improvement Tips:\n" +
        "1. Keep attendance above 80%.\n" +
        "2. Do 20 min short revision after each lecture.\n" +
        "3. Start assignments early and practice mock tests before exams.\n" +
        "4. Use the What-If Simulator above to test score targets in real time."
      );
    }

    if (query.includes("help") || query.includes("hi") || query.includes("hello") || query.includes("salam")) {
      return (
        `Hello! I am analyzing your ${enrichedStudents.length} live student record(s). Ask:\n` +
        "- 'Who is at risk?'\n" +
        "- 'Top student?' / 'Lowest student?'\n" +
        "- 'Pass fail status'\n" +
        "- 'Class average?' / 'Model status'\n" +
        "- Or type any student's name or roll number!"
      );
    }

    return (
      "I couldn't match that query to a student or command. Try:\n" +
      "'Who is at risk?', 'Top student?', 'Lowest student?', 'Pass fail', 'Class average?', 'Model status', or a student's name/roll no."
    );
  }

  return {
    trainModel,
    predictScore,
    getLetterGrade,
    analyzeRiskAndTips,
    runKMeansClustering,
    evaluateAllStudents,
    answerQuery
  };
})();
