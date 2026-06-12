# Smart Study Planner

A responsive frontend project for planning study tasks, tracking Pomodoro focus sessions, collecting study data, and visualizing productivity analytics with Chart.js.

## Features

- Add, edit, delete, search, filter, and complete study tasks
- Store subject, topic, priority, deadline, and estimated study time
- Run a Pomodoro timer with focus, break, start, pause, and reset controls
- Track today's focus sessions and total focus minutes
- Save tasks and session history in browser localStorage
- Generate analytics for completion rate, subject-wise performance, weekly trend, streak, most productive subject, peak study time, and smart insights

## Folder Structure

```text
smart-study-planner/
├── index.html
├── css/
│   ├── style.css
│   └── dashboard.css
├── js/
│   ├── app.js
│   ├── storage.js
│   ├── pomodoro.js
│   ├── analytics.js
│   └── charts.js
├── assets/
│   ├── icons/
│   └── images/
├── data/
│   └── sample.json
└── README.md
```

## How To Run

Open `index.html` in a browser. Internet access is needed for the Chart.js CDN script.

## Data Point Format

Every completed task can be represented as:

```json
{
  "subject": "DSA",
  "topic": "Trees",
  "completed": true,
  "studyTime": 45,
  "date": "2026-06-12"
}
```

## Next Improvements

- Export analytics to CSV
- Add task categories or tags
- Connect Pomodoro sessions to a selected subject
- Add notifications when a session ends
- Add dark mode
