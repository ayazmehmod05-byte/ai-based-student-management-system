# Student Management System

A clean, **zero-setup** Student Management System built with pure **HTML, CSS, and JavaScript** featuring **separate Student & Teacher Portals**, **real-time analytics**, and **zero sample data**.

## Portal Architecture

1. **Role Selection Portal:** Choose **Student Portal** or **Teacher Portal**.
2. **Login / Create Account Screen:**
   - **Students:** `Roll Number` + `Password` (Create Account asks for `Full Name`, `Roll Number`, `Semester / Section`, and `Password`).
   - **Teachers:** `Teacher Name` + `Subject Name` + `Password` (entered once on signup/login — no separate Subjects tab needed).
   - **`Take a Demo` button:** Directly opens the selected role's dashboard without signing in.
   - *Note:* Auth accounts are stored locally in the browser (`localStorage`) for UI preview — no backend database is connected yet.
3. **Teacher Dashboard (3 Tabs):**
   - **Overview & Roster:** Live KPI stats, Add/Edit/Delete students, Live Estimate Preview, Search/Filter table, Details modal, and **Export CSV**.
   - **Analytics & Groups:** Real-time **K-Means Clustering (`k = 3`)**, adaptive **Linear Regression** model weights (`MAE` shown when 3+ students have an Actual Final Score), and What-If Score Simulator.
   - **Smart Assistant:** Live Q&A over class records, risk alerts, pass/fail counts, top/lowest scores, and model status.
4. **Student Dashboard (3 Tabs, Privacy-Scoped):**
   - **My Overview:** Personal score, grade, attendance, risk status, metric breakdown, study plan (matched by Roll Number — never displays other students' records), plus summary cards for self-checked subjects.
   - **Marks & Grades:** Enter your own marks for any subject (using the exact same grading, risk, and study-tip logic as the Teacher Portal) with live result preview, saved per-student table (`Details`, `Edit`, `Delete`), plus a quick What-If Grade Simulator.
   - **Study Assistant:** Personal Q&A scoped strictly to the student's own metrics and self-checked subjects.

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
│   ├── data.js         # localStorage helpers (students, local accounts, session)
│   ├── ai-engine.js    # Regression, K-Means, Expert System & role-aware NLP Assistant
│   └── app.js          # Portal routing, auth, CRUD, live preview & toasts
└── README.md           # Documentation
```

## How to Run

Open `index.html` in any modern web browser (Chrome, Edge, Firefox) — no installation or server needed.
