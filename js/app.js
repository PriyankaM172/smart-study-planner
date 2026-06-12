(function () {
  const form = document.querySelector("#taskForm");
  const taskId = document.querySelector("#taskId");
  const subject = document.querySelector("#subject");
  const topic = document.querySelector("#topic");
  const priority = document.querySelector("#priority");
  const deadline = document.querySelector("#deadline");
  const estimatedTime = document.querySelector("#estimatedTime");
  const taskTableBody = document.querySelector("#taskTableBody");
  const emptyTasks = document.querySelector("#emptyTasks");
  const cancelEditBtn = document.querySelector("#cancelEditBtn");
  const searchInput = document.querySelector("#taskSearch");
  const priorityFilter = document.querySelector("#priorityFilter");
  const completionBadge = document.querySelector("#completionBadge");
  const insightsList = document.querySelector("#insightsList");

  const pomodoro = new Pomodoro({
    display: document.querySelector("#timerDisplay"),
    modeLabel: document.querySelector("#timerMode"),
    focusInput: document.querySelector("#focusMinutes"),
    breakInput: document.querySelector("#breakMinutes"),
    onSessionComplete: (session) => {
      StudyStorage.addSession(session);
      render();
    }
  });

  function todayKey() {
    return new Date().toISOString().slice(0, 10);
  }

  function taskFromForm() {
    return {
      subject: subject.value.trim(),
      topic: topic.value.trim(),
      priority: priority.value,
      deadline: deadline.value,
      estimatedTime: Number(estimatedTime.value)
    };
  }

  function resetForm() {
    form.reset();
    taskId.value = "";
    priority.value = "Medium";
    estimatedTime.value = 25;
    cancelEditBtn.classList.add("hidden");
  }

  function handleSubmit(event) {
    event.preventDefault();
    const payload = taskFromForm();

    if (taskId.value) {
      StudyStorage.updateTask(taskId.value, payload);
    } else {
      StudyStorage.addTask(payload);
    }

    resetForm();
    render();
  }

  function filteredTasks(tasks) {
    const query = searchInput.value.trim().toLowerCase();
    const selectedPriority = priorityFilter.value;

    return tasks.filter((task) => {
      const matchesText = !query
        || task.subject.toLowerCase().includes(query)
        || task.topic.toLowerCase().includes(query);
      const matchesPriority = selectedPriority === "All" || task.priority === selectedPriority;
      return matchesText && matchesPriority;
    });
  }

  function renderTasks(tasks) {
    const visibleTasks = filteredTasks(tasks);
    taskTableBody.innerHTML = "";
    emptyTasks.classList.toggle("hidden", visibleTasks.length > 0);

    visibleTasks.forEach((task) => {
      const row = document.createElement("tr");
      row.className = task.completed ? "completed" : "";
      row.innerHTML = `
        <td><input class="status-checkbox" type="checkbox" ${task.completed ? "checked" : ""} aria-label="Mark ${task.topic} complete"></td>
        <td>${escapeHtml(task.subject)}</td>
        <td>${escapeHtml(task.topic)}</td>
        <td><span class="priority ${task.priority.toLowerCase()}">${task.priority}</span></td>
        <td>${task.deadline}</td>
        <td>${task.estimatedTime} min</td>
        <td>
          <div class="row-actions">
            <button class="button secondary" type="button" data-action="edit">Edit</button>
            <button class="button danger" type="button" data-action="delete">Delete</button>
          </div>
        </td>
      `;

      row.querySelector(".status-checkbox").addEventListener("change", (event) => {
        const completed = event.target.checked;
        StudyStorage.updateTask(task.id, {
          completed,
          completedAt: completed ? new Date().toISOString() : null,
          actualStudyTime: completed ? Number(task.estimatedTime) : 0
        });
        render();
      });

      row.querySelector("[data-action='edit']").addEventListener("click", () => editTask(task));
      row.querySelector("[data-action='delete']").addEventListener("click", () => {
        StudyStorage.deleteTask(task.id);
        render();
      });

      taskTableBody.appendChild(row);
    });
  }

  function editTask(task) {
    taskId.value = task.id;
    subject.value = task.subject;
    topic.value = task.topic;
    priority.value = task.priority;
    deadline.value = task.deadline;
    estimatedTime.value = task.estimatedTime;
    cancelEditBtn.classList.remove("hidden");
    subject.focus();
  }

  function renderPomodoroSummary(sessions) {
    const todaySessions = sessions.filter((session) => (
      session.type === "focus" && session.startedAt.slice(0, 10) === todayKey()
    ));
    const totalMinutes = todaySessions.reduce((sum, session) => sum + Number(session.duration || 0), 0);

    document.querySelector("#todaySessions").textContent = todaySessions.length;
    document.querySelector("#todayFocusTime").textContent = `${totalMinutes} min`;
  }

  function renderDashboard(tasks, sessions) {
    const rate = StudyAnalytics.completionRate(tasks);
    const totals = StudyAnalytics.subjectTotals(tasks, sessions);
    const trend = StudyAnalytics.weeklyTrend(tasks, sessions);
    const productive = StudyAnalytics.mostProductiveSubject(totals);
    const peak = StudyAnalytics.peakStudyWindow(sessions);

    completionBadge.textContent = `${rate}% complete`;
    document.querySelector("#completionRate").textContent = `${rate}%`;
    document.querySelector("#studyStreak").textContent = `${StudyAnalytics.dailyStudyStreak(tasks, sessions)} days`;
    document.querySelector("#mostProductiveSubject").textContent = productive.subject === "None"
      ? "None"
      : `${productive.subject} (${Math.round(productive.minutes / 60 * 10) / 10}h)`;
    document.querySelector("#peakStudyTime").textContent = peak.label;

    insightsList.innerHTML = StudyAnalytics.smartInsights(tasks, sessions)
      .map((insight) => `<li>${escapeHtml(insight)}</li>`)
      .join("");

    StudyCharts.renderSubjectChart(document.querySelector("#subjectChart"), totals);
    StudyCharts.renderWeeklyChart(document.querySelector("#weeklyChart"), trend);
  }

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, (char) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;"
    }[char]));
  }

  function render() {
    const tasks = StudyStorage.getTasks();
    const sessions = StudyStorage.getSessions();
    renderTasks(tasks);
    renderPomodoroSummary(sessions);
    renderDashboard(tasks, sessions);
  }

  function loadSampleData() {
    const now = new Date();
    const daysAgo = (days) => {
      const date = new Date(now);
      date.setDate(date.getDate() - days);
      return date;
    };

    const sampleTasks = [
      ["DSA", "Trees", "High", 45, 0],
      ["DBMS", "Transactions", "Medium", 35, 1],
      ["OS", "Scheduling", "High", 50, 2],
      ["CN", "Routing", "Low", 30, 3],
      ["DSA", "Graphs", "High", 60, 4],
      ["DBMS", "Indexing", "Medium", 40, 5]
    ].map(([taskSubject, taskTopic, taskPriority, time, days]) => ({
      id: crypto.randomUUID(),
      subject: taskSubject,
      topic: taskTopic,
      priority: taskPriority,
      deadline: daysAgo(days).toISOString().slice(0, 10),
      estimatedTime: time,
      actualStudyTime: time,
      completed: days !== 5,
      createdAt: daysAgo(days + 2).toISOString(),
      completedAt: days !== 5 ? daysAgo(days).toISOString() : null
    }));

    const sampleSessions = [25, 25, 50, 30, 45, 20].map((duration, index) => {
      const startedAt = daysAgo(index);
      startedAt.setHours(19 + (index % 3), 0, 0, 0);
      const endedAt = new Date(startedAt);
      endedAt.setMinutes(endedAt.getMinutes() + duration);
      return {
        id: crypto.randomUUID(),
        type: "focus",
        duration,
        startedAt: startedAt.toISOString(),
        endedAt: endedAt.toISOString()
      };
    });

    StudyStorage.saveTasks(sampleTasks);
    StudyStorage.saveSessions(sampleSessions);
    resetForm();
    render();
  }

  form.addEventListener("submit", handleSubmit);
  cancelEditBtn.addEventListener("click", resetForm);
  searchInput.addEventListener("input", render);
  priorityFilter.addEventListener("change", render);
  document.querySelector("#startTimerBtn").addEventListener("click", () => pomodoro.start());
  document.querySelector("#pauseTimerBtn").addEventListener("click", () => pomodoro.pause());
  document.querySelector("#resetTimerBtn").addEventListener("click", () => pomodoro.reset());
  document.querySelector("#focusMinutes").addEventListener("change", () => pomodoro.setDurations());
  document.querySelector("#breakMinutes").addEventListener("change", () => pomodoro.setDurations());
  document.querySelector("#loadSampleBtn").addEventListener("click", loadSampleData);
  document.querySelector("#clearDataBtn").addEventListener("click", () => {
    if (confirm("Clear all tasks and Pomodoro sessions?")) {
      StudyStorage.clearAll();
      resetForm();
      render();
    }
  });

  render();
})();
