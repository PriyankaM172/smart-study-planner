(function () {
  const TASKS_KEY = "smartStudyPlanner.tasks";
  const SESSIONS_KEY = "smartStudyPlanner.sessions";

  function read(key, fallback) {
    try {
      const value = localStorage.getItem(key);
      return value ? JSON.parse(value) : fallback;
    } catch (error) {
      console.warn("Storage read failed", error);
      return fallback;
    }
  }

  function write(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }

  function uid(prefix) {
    return `${prefix}-${Date.now()}-${Math.random().toString(16).slice(2)}`;
  }

  window.StudyStorage = {
    getTasks() {
      return read(TASKS_KEY, []);
    },
    saveTasks(tasks) {
      write(TASKS_KEY, tasks);
    },
    addTask(task) {
      const tasks = this.getTasks();
      const nextTask = {
        id: uid("task"),
        completed: false,
        createdAt: new Date().toISOString(),
        completedAt: null,
        actualStudyTime: 0,
        ...task
      };
      tasks.push(nextTask);
      this.saveTasks(tasks);
      return nextTask;
    },
    updateTask(id, updates) {
      const tasks = this.getTasks().map((task) => (
        task.id === id ? { ...task, ...updates } : task
      ));
      this.saveTasks(tasks);
      return tasks.find((task) => task.id === id);
    },
    deleteTask(id) {
      this.saveTasks(this.getTasks().filter((task) => task.id !== id));
    },
    getSessions() {
      return read(SESSIONS_KEY, []);
    },
    saveSessions(sessions) {
      write(SESSIONS_KEY, sessions);
    },
    addSession(session) {
      const sessions = this.getSessions();
      const nextSession = {
        id: uid("session"),
        type: "focus",
        startedAt: new Date().toISOString(),
        endedAt: new Date().toISOString(),
        ...session
      };
      sessions.push(nextSession);
      this.saveSessions(sessions);
      return nextSession;
    },
    clearAll() {
      localStorage.removeItem(TASKS_KEY);
      localStorage.removeItem(SESSIONS_KEY);
    }
  };
})();
