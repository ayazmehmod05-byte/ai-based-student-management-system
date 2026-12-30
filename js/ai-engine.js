// AI Engine: 4 simple, viva-friendly Artificial Intelligence modules
// 1. Multiple Linear Regression (Gradient Descent) -> Final Score Prediction
// 2. Rule-Based Expert System -> Risk Detection & Personalized Study Tips
// 3. K-Means Clustering (k = 3) -> Automatic Student Grouping
// 4. Intent-Based Assistant (Simple NLP) -> Natural-Language Q&A

const AIEngine = (() => {
  const FEATURE_NAMES = ["attendance", "assignment", "quiz", "midterm", "studyHours"];
  const FEATURE_LABELS = ["Attendance", "Assignments", "Quizzes", "Midterm", "Study Hours"];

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
  // 1. Supervised Learning: Multiple Linear Regression
  // -------------------------------------------------------
  function trainLinearRegression(dataset, learningRate = 0.08, epochs = 1200) {
    const numFeatures = FEATURE_NAMES.length;
    const weights = new Array(numFeatures).fill(0.15);
    let bias = 0.02;
    const n = dataset.length;

    if (n === 0) {
      return { weights, bias, labels: FEATURE_LABELS };
    }

    const xs = dataset.map(normalizeFeatures);
    const ys = dataset.map((row) => clamp(Number(row.finalScore) || 0, 0, 100) / 100);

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

    return { weights, bias, labels: FEATURE_LABELS };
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
  // 2. Knowledge-Based AI: Rule-Based Expert System
  // -------------------------------------------------------
  function analyzeRiskAndTips(student, predictedScore) {
    const reasons = [];
    const tips = [];
    let riskPoints = 0;

    if (student.attendance < 65) {
      riskPoints += 35;
      reasons.push(`Critical attendance (${student.attendance}%): below 65% threshold.`);
      tips.push("Attend every upcoming lecture to meet the 75% attendance requirement.");
    } else if (student.attendance < 75) {
      riskPoints += 18;
      reasons.push(`Borderline attendance (${student.attendance}%): close to minimum requirement.`);
      tips.push("Aim for at least 85% attendance over the next 4 weeks.");
    }

    if (student.midterm < 50) {
      riskPoints += 30;
      reasons.push(`Low midterm score (${student.midterm}%): needs urgent concept recovery.`);
      tips.push("Review midterm mistakes with the instructor and solve past exam questions.");
    } else if (student.midterm < 65) {
      riskPoints += 15;
      reasons.push(`Average midterm score (${student.midterm}%): room for stronger exam prep.`);
      tips.push("Practice timed mock tests to improve midterm-to-final performance.");
    }

    if (student.assignment < 55) {
      riskPoints += 15;
      reasons.push(`Weak assignment performance (${student.assignment}%).`);
      tips.push("Start assignments 3 days early and double-check rubric requirements.");
    } else if (student.assignment < 70) {
      riskPoints += 8;
      tips.push("Focus on neat formatting and complete reasoning in assignments.");
    }

    if (student.quiz < 55) {
      riskPoints += 15;
      reasons.push(`Low quiz scores (${student.quiz}%): indicates inconsistent weekly revision.`);
      tips.push("Do 20 minutes of short recap notes after each class for weekly quizzes.");
    } else if (student.quiz < 70) {
      riskPoints += 7;
      tips.push("Revise lecture slides one day before each quiz.");
    }

    if (student.studyHours < 5) {
      riskPoints += 15;
      reasons.push(`Low self-study time (${student.studyHours} hrs/week).`);
      tips.push("Increase focused self-study to at least 8–10 hours per week (Pomodoro method).");
    } else if (student.studyHours < 8) {
      riskPoints += 6;
      tips.push("Add 2 extra focused study hours per week targeting weaker topics.");
    }

    if (predictedScore < 50) {
      riskPoints += 25;
      reasons.push(`Predicted final score (${predictedScore}%) is in the failing range.`);
    } else if (predictedScore < 65) {
      riskPoints += 12;
      reasons.push(`Predicted final score (${predictedScore}%) needs improvement for a safer grade.`);
    }

    const riskScore = clamp(riskPoints, 0, 100);
    let riskLevel = "Low Risk";
    if (riskScore >= 45 || predictedScore < 52 || student.attendance < 60) {
      riskLevel = "High Risk";
    } else if (riskScore >= 20 || predictedScore < 68) {
      riskLevel = "Medium Risk";
    }

    if (reasons.length === 0) {
      reasons.push("All academic indicators (attendance, assessments, and study hours) are healthy.");
    }

    if (tips.length === 0) {
      tips.push("Maintain your current routine and revise consistently before finals.");
      tips.push("Try peer tutoring or solving advanced AI case studies to aim for an A+.");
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
      name: student.name,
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

    // Deterministic centroid initialization: lowest, middle, highest overall student
    const sorted = [...vectors].sort((a, b) => avgVectorValue(a.vec) - avgVectorValue(b.vec));
    const centroids = [
      [...sorted[0].vec],
      [...sorted[Math.floor(sorted.length / 2)].vec],
      [...sorted[sorted.length - 1].vec]
    ];

    let assignments = new Array(vectors.length).fill(0);

    for (let iter = 0; iter < maxIterations; iter++) {
      let changed = false;

      // Step A: Assign each student to nearest centroid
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

      // Step B: Recompute centroids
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

    // Rank clusters from lowest average to highest average so labels are meaningful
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
  // Full Class Evaluation Helper
  // -------------------------------------------------------
  function evaluateAllStudents(model, students) {
    const clustering = runKMeansClustering(students, 3);
    const enriched = students.map((student) => {
      const predictedScore = predictScore(model, student);
      const predictedGrade = getLetterGrade(predictedScore);
      const analysis = analyzeRiskAndTips(student, predictedScore);
      const cluster = clustering.labels.get(student.id) || "Steady Learners";
      return {
        ...student,
        predictedScore,
        predictedGrade,
        riskLevel: analysis.riskLevel,
        riskScore: analysis.riskScore,
        reasons: analysis.reasons,
        tips: analysis.tips,
        cluster
      };
    });

    return { enriched, clusters: clustering.groups };
  }

  // -------------------------------------------------------
  // 4. Simple NLP: Intent-Based AI Assistant
  // -------------------------------------------------------
  function answerQuery(rawQuery, enrichedStudents) {
    const query = rawQuery.trim().toLowerCase();
    if (!query) {
      return "Please type a question, e.g. 'Who is at risk?', 'Top student?', or a student's name.";
    }

    if (enrichedStudents.length === 0) {
      return "No students are in the roster yet. Add a student first so I can analyze the data.";
    }

    // Direct student lookup by name or roll number
    const matchedStudent = enrichedStudents.find(
      (s) =>
        query.includes(s.name.toLowerCase()) ||
        query.includes(s.name.toLowerCase().split(" ")[0]) ||
        query.includes(s.rollNo.toLowerCase())
    );
    if (matchedStudent && !query.includes("all")) {
      return (
        `${matchedStudent.name} (${matchedStudent.rollNo})\n` +
        `Predicted Final: ${matchedStudent.predictedScore}% (${matchedStudent.predictedGrade})\n` +
        `Risk Level: ${matchedStudent.riskLevel} | Cluster: ${matchedStudent.cluster}\n` +
        `Top Tip: ${matchedStudent.tips[0]}`
      );
    }

    if (
      query.includes("at risk") ||
      query.includes("risk") ||
      query.includes("weak") ||
      query.includes("fail") ||
      query.includes("danger")
    ) {
      const highRisk = enrichedStudents.filter((s) => s.riskLevel === "High Risk");
      if (highRisk.length === 0) {
        return "Good news! Currently no students are flagged as High Risk.";
      }
      const lines = highRisk.map(
        (s) => `- ${s.name} (${s.predictedScore}%, Att: ${s.attendance}%)`
      );
      return `High-Risk Students (${highRisk.length}):\n${lines.join("\n")}\n\nAction: Schedule mentoring and attendance check-ins.`;
    }

    if (
      query.includes("top") ||
      query.includes("best") ||
      query.includes("highest") ||
      query.includes("first") ||
      query.includes("leader")
    ) {
      const sorted = [...enrichedStudents].sort((a, b) => b.predictedScore - a.predictedScore);
      const top = sorted.slice(0, Math.min(3, sorted.length));
      const lines = top.map(
        (s, i) => `${i + 1}. ${s.name} — ${s.predictedScore}% (${s.predictedGrade})`
      );
      return `Top Predicted Performers:\n${lines.join("\n")}`;
    }

    if (
      query.includes("average") ||
      query.includes("avg") ||
      query.includes("stat") ||
      query.includes("summary") ||
      query.includes("overview")
    ) {
      const n = enrichedStudents.length;
      const avgPred =
        enrichedStudents.reduce((sum, s) => sum + s.predictedScore, 0) / n;
      const avgAtt =
        enrichedStudents.reduce((sum, s) => sum + s.attendance, 0) / n;
      const highCount = enrichedStudents.filter((s) => s.riskLevel === "High Risk").length;
      return (
        `Class Summary (${n} students):\n` +
        `- Avg Predicted Final: ${avgPred.toFixed(1)}%\n` +
        `- Avg Attendance: ${avgAtt.toFixed(1)}%\n` +
        `- High-Risk Count: ${highCount}`
      );
    }

    if (query.includes("cluster") || query.includes("group")) {
      const counts = { "High Performers": 0, "Steady Learners": 0, "Need Support": 0 };
      enrichedStudents.forEach((s) => {
        counts[s.cluster] = (counts[s.cluster] || 0) + 1;
      });
      return (
        `K-Means Cluster Summary (k = 3):\n` +
        `- High Performers: ${counts["High Performers"]}\n` +
        `- Steady Learners: ${counts["Steady Learners"]}\n` +
        `- Need Support: ${counts["Need Support"]}`
      );
    }

    if (
      query.includes("attendance") ||
      query.includes("improve") ||
      query.includes("tip") ||
      query.includes("advice")
    ) {
      return (
        "AI Study Tips:\n" +
        "1. Keep attendance above 80% for steady learning.\n" +
        "2. Revise weekly notes for 20 min after each lecture.\n" +
        "3. Practice past papers early before midterms and finals.\n" +
        "4. Use the What-If Predictor sliders above to simulate improvements!"
      );
    }

    if (query.includes("help") || query.includes("hi") || query.includes("hello")) {
      return (
        "Hi! I can answer questions about your class data. Try:\n" +
        "- 'Who is at risk?'\n" +
        "- 'Top student?'\n" +
        "- 'Class average?'\n" +
        "- 'Cluster summary'\n" +
        "- Or type any student's name (e.g. 'Bilal')."
      );
    }

    return (
      "I didn't recognize that exact question. Try asking:\n" +
      "'Who is at risk?', 'Top student?', 'Class average?', 'Cluster summary', or a student's name."
    );
  }

  return {
    trainLinearRegression,
    predictScore,
    getLetterGrade,
    analyzeRiskAndTips,
    runKMeansClustering,
    evaluateAllStudents,
    answerQuery
  };
})();
