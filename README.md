# Student Management System

A clean, **zero-setup** Student Management System built with pure **HTML, CSS, and JavaScript**. Open `index.html` in any browser to manage real student records with **zero sample data** and **real-time analytics** powered by adaptive algorithms under the hood.

## Features

- **Clean Real-Time Workspace:** Starts completely empty — only displays and analyzes the actual records you enter (saved locally in `localStorage`).
- **Student Management (CRUD):** Add, edit, delete, search, and filter students with live validation and duplicate roll-number protection.
- **Live Form Estimate Preview:** As you type attendance, marks, or study hours, see the estimated final score, grade, and risk status before submitting.
- **Adaptive Final Score Prediction:** Uses balanced baseline weights initially, and automatically **trains a live Linear Regression model** on your real entries as soon as 3 or more students include an optional **Actual Final Score**.
- **At-Risk Alerts & Study Recommendations:** Automatically flags **Low Risk**, **Medium Risk**, and **High Risk** students with reasons and tailored study plans.
- **Automatic Performance Grouping:** Groups students in real time into **High Performers**, **Steady Learners**, and **Need Support** (`K-Means`, `k = 3`).
- **What-If Score Simulator:** Interactive sliders to test how score/attendance changes impact predicted grades.
- **Live Smart Assistant:** Answers natural-language questions over your real records (*"Who is at risk?"*, *"Top student?"*, *"Lowest student?"*, *"Pass fail status"*, *"Class average?"*, *"Model status"*, semester lookup, or any student's name/roll number).
- **CSV Export & Clear Data:** Export all real records (including estimates and risk levels) to CSV or clear browser storage anytime.

## Underlying Algorithms

| Algorithm | Category | Role |
| :--- | :--- | :--- |
| **Adaptive Multiple Linear Regression** (Gradient Descent) | Supervised Learning | Learns live weights from real labeled student records (`Actual Final Score`). |
| **K-Means Clustering** (`k = 3`) | Unsupervised Learning | Groups students into 3 performance tiers in real time. |
| **Rule-Based Expert System** | Knowledge-Based AI | Classifies risk levels and generates study recommendations. |
| **Intent-Based Assistant** | Simple NLP | Answers live queries about class stats, risk, grades, and individual students. |

## Project Structure

```text
ai-based-student-management-system/
├── index.html          # Main dashboard UI layout
├── css/
│   └── style.css       # Clean, smooth, responsive styling
├── js/
│   ├── data.js         # Clean localStorage helpers (zero sample data)
│   ├── ai-engine.js    # Adaptive Regression, K-Means, Expert System & NLP Assistant
│   └── app.js          # Real-time UI controller, live preview, toasts & CRUD
└── README.md           # Documentation
```

## How to Run

1. Open `index.html` in any modern browser (Chrome, Edge, Firefox).
2. Add your first real student record — stats, groups, predictions, and Smart Assistant replies update instantly.
3. Optionally enter **Actual Final Score** for 3+ students to activate live model retraining on your own class data.
