# Student Management System

A clean, **zero-setup** Student Management System built with pure **HTML, CSS, and JavaScript** featuring **separate Student & Teacher Portals**, **Subjects & Assigned Teachers**, **real-time analytics**, and **zero sample data**.

## Portal Architecture

1. **Role Selection Portal:** Choose **Student Portal** or **Teacher Portal**.
2. **Login / Create Account Screen:**
   - **Students:** `Roll Number` + `Password` (plus `Full Name` & `Semester` on signup).
   - **Teachers:** `Username / Email` + `Password` (plus `Full Name` & `Department` on signup).
   - **`Take a Demo` button:** Directly opens the selected role's dashboard without signing in.
   - *Note:* Auth accounts are stored locally in the browser (`localStorage`) for UI preview — no backend database is connected yet.
3. **Teacher Dashboard:**
   - **Overview & Roster:** Live KPI stats, Add/Edit/Delete students with optional **Subject** assignment, Live Estimate Preview, Search/Filter table, Details modal, and **Export CSV**.
   - **Subjects & Teachers:** Add, edit, and delete subjects along with subject code, credit hours, and assigned teacher name.
   - **Analytics & Groups:** Real-time **K-Means Clustering (`k = 3`)**, adaptive **Linear Regression** model weights (`MAE` shown when 3+ students have an Actual Final Score), and What-If Score Simulator.
   - **Smart Assistant:** Live Q&A over class records, risk alerts, pass/fail counts, top/lowest scores, subjects & teachers, and model status.
4. **Student Dashboard (Privacy-Scoped):**
   - **My Overview:** Personal score, grade, attendance, risk status, metric breakdown, and study plan (matched by Roll Number — never displays other students' records).
   - **My Subjects:** Card grid of subjects and assigned teachers added in the Teacher Portal.
   - **Grade Calculator:** Personal real-time What-If grade simulator.
   - **Study Assistant:** Personal Q&A scoped to the student's own metrics and subjects.

## Underlying Algorithms

| Algorithm | Category | Role |
| :--- | :--- | :--- |
| **Adaptive Multiple Linear Regression** | Supervised Learning | Retrains live on real labeled records (`Actual Final Score`). |
| **K-Means Clustering (`k = 3`)** | Unsupervised Learning | Automatically groups students into 3 performance tiers. |
| **Rule-Based Expert System** | Knowledge-Based AI | Classifies risk levels and generates study plans. |
| **Role-Aware Intent Assistant** | Simple NLP | Answers live queries separately for Teachers and Students. |

## Project Structure

```text
ai-based-student-management-system/
├── index.html          # Role portal, auth screens, Teacher & Student dashboards
├── css/
│   └── style.css       # Professional responsive styling
├── js/
│   ├── data.js         # localStorage helpers (students, subjects, local accounts, session)
│   ├── ai-engine.js    # Regression, K-Means, Expert System & role-aware NLP Assistant
│   └── app.js          # Portal routing, auth, subjects, CRUD, live preview & toasts
└── README.md           # Documentation
```

## How to Run

Open `index.html` in any modern web browser (Chrome, Edge, Firefox) — no installation or server needed.
