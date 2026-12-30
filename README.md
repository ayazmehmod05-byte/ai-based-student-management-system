# AI-Based Student Management System

A **simple, zero-setup** AI-Based Student Management System built with pure **HTML, CSS, and JavaScript** for an **Artificial Intelligence** course project. Just open `index.html` in any browser — no server or installation required!

## Features

- **Student Management (CRUD):** Add, edit, delete, search, and filter students with persistent browser storage (`localStorage`).
- **Live Class Dashboard:** Automatically updates Total Students, Average Predicted Score, Average Attendance, and At-Risk Student count.
- **Predicted Final Score & Grade:** Estimates each student's final score (0–100) and letter grade (`A+` to `F`).
- **At-Risk Alert System:** Flags students as **Low Risk**, **Medium Risk**, or **High Risk** with clear reasoning.
- **Personalized Study Recommendations:** Rule-based expert advice tailored to each student's weak areas.
- **Interactive "What-If" AI Simulator:** Adjust sliders for attendance, assignments, quizzes, midterm, and study hours to see live predicted results.
- **Automatic Student Clustering:** Groups students into **High Performers**, **Steady Learners**, and **Need Support**.
- **AI Assistant Chat:** Ask natural-language questions like *"Who is at risk?"*, *"Top student?"*, *"Class average?"*, or a student's name.
- **CSV Export & Sample Data:** Export the complete roster with AI predictions to CSV or reset to sample data anytime.

## AI Concepts Used (Easy to Explain in Viva)

| AI Technique | Type | Purpose in This Project |
| :--- | :--- | :--- |
| **Multiple Linear Regression** (Gradient Descent) | Supervised Learning | Learns feature weights (attendance, assignments, quiz, midterm, study hours) to predict final score. |
| **K-Means Clustering** (`k = 3`) | Unsupervised Learning | Automatically groups students into 3 performance clusters based on academic metrics. |
| **Rule-Based Expert System** | Knowledge-Based AI | Classifies student risk level and produces personalized study recommendations. |
| **Intent-Based Assistant** | Simple NLP | Matches keywords and student names in user queries to answer questions about class data. |

## Project Structure

```text
ai-based-student-management-system/
├── index.html          # Main dashboard UI layout
├── css/
│   └── style.css       # Clean responsive academic styling
├── js/
│   ├── data.js         # Sample student dataset & localStorage helpers
│   ├── ai-engine.js    # Linear Regression, K-Means, Expert System & NLP Assistant
│   └── app.js          # UI controller (CRUD, filters, modal, simulator, chat)
└── README.md           # Project documentation
```

## How to Run

1. Download or clone this repository.
2. Double-click `index.html` to open it in any modern web browser (Chrome, Edge, Firefox).
3. Explore the dashboard, add or edit students, open AI Insights, try the What-If Predictor, or chat with the AI Assistant.

## License

Created for educational purposes as an Artificial Intelligence subject project.
