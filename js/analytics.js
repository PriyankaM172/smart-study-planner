(function () {
  const dayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

  function minutesBetween(start, end) {
    return Math.max(0, Math.round((new Date(end) - new Date(start)) / 60000));
  }

  function taskStudyMinutes(task) {
    return Number(task.actualStudyTime || task.estimatedTime || 0);
  }

  function dateKey(value) {
    return new Date(value).toISOString().slice(0, 10);
  }

  function sameDate(a, b) {
    return dateKey(a) === dateKey(b);
  }

  function completedDataPoints(tasks) {
    return tasks
      .filter((task) => task.completed)
      .map((task) => ({
        subject: task.subject,
        topic: task.topic,
        completed: true,
        studyTime: taskStudyMinutes(task),
        date: dateKey(task.completedAt || task.deadline || task.createdAt)
      }));
  }

  function completionRate(tasks) {
    if (!tasks.length) {
      return 0;
    }
    const completed = tasks.filter((task) => task.completed).length;
    return Math.round((completed / tasks.length) * 100);
  }

  function subjectTotals(tasks, sessions) {
    const totals = {};

    completedDataPoints(tasks).forEach((point) => {
      totals[point.subject] = (totals[point.subject] || 0) + point.studyTime;
    });

    sessions
      .filter((session) => session.type === "focus" && session.subject)
      .forEach((session) => {
        totals[session.subject] = (totals[session.subject] || 0) + Number(session.duration || 0);
      });

    return totals;
  }

  function weeklyTrend(tasks, sessions) {
    const totals = dayNames.reduce((acc, day) => ({ ...acc, [day]: 0 }), {});

    completedDataPoints(tasks).forEach((point) => {
      const day = dayNames[new Date(point.date).getDay()];
      totals[day] += point.studyTime;
    });

    sessions
      .filter((session) => session.type === "focus")
      .forEach((session) => {
        const day = dayNames[new Date(session.startedAt).getDay()];
        totals[day] += Number(session.duration || minutesBetween(session.startedAt, session.endedAt));
      });

    return totals;
  }

  function dailyStudyStreak(tasks, sessions) {
    const activeDates = new Set();
    completedDataPoints(tasks).forEach((point) => activeDates.add(point.date));
    sessions
      .filter((session) => session.type === "focus")
      .forEach((session) => activeDates.add(dateKey(session.startedAt)));

    let streak = 0;
    const cursor = new Date();
    while (activeDates.has(dateKey(cursor))) {
      streak += 1;
      cursor.setDate(cursor.getDate() - 1);
    }
    return streak;
  }

  function mostProductiveSubject(totals) {
    const sorted = Object.entries(totals).sort((a, b) => b[1] - a[1]);
    if (!sorted.length || sorted[0][1] === 0) {
      return { subject: "None", minutes: 0 };
    }
    return { subject: sorted[0][0], minutes: sorted[0][1] };
  }

  function peakStudyWindow(sessions) {
    const buckets = {};
    sessions
      .filter((session) => session.type === "focus")
      .forEach((session) => {
        const hour = new Date(session.startedAt).getHours();
        const bucketStart = Math.floor(hour / 3) * 3;
        buckets[bucketStart] = (buckets[bucketStart] || 0) + Number(session.duration || 0);
      });

    const [hour, minutes] = Object.entries(buckets).sort((a, b) => b[1] - a[1])[0] || [];
    if (!hour) {
      return { label: "No sessions", minutes: 0 };
    }

    const start = Number(hour);
    const end = start + 3;
    return {
      label: `${formatHour(start)} - ${formatHour(end)}`,
      minutes
    };
  }

  function formatHour(hour) {
    const normalized = hour % 24;
    const suffix = normalized >= 12 ? "PM" : "AM";
    const display = normalized % 12 || 12;
    return `${display} ${suffix}`;
  }

  function smartInsights(tasks, sessions) {
    const completed = tasks.filter((task) => task.completed);
    const trend = weeklyTrend(tasks, sessions);
    const totals = subjectTotals(tasks, sessions);
    const productive = mostProductiveSubject(totals);
    const peak = peakStudyWindow(sessions);
    const sessionDurations = sessions.filter((session) => session.type === "focus").map((session) => Number(session.duration || 0));
    const averageSession = sessionDurations.length
      ? Math.round(sessionDurations.reduce((sum, value) => sum + value, 0) / sessionDurations.length)
      : 0;
    const topDay = Object.entries(trend).sort((a, b) => b[1] - a[1])[0];

    const insights = [];

    if (productive.minutes > 0) {
      insights.push(`Most studied subject: ${productive.subject} with ${Math.round(productive.minutes / 60 * 10) / 10} hours.`);
    }

    if (topDay && topDay[1] > 0) {
      insights.push(`Most productive day: ${topDay[0]} with ${topDay[1]} minutes.`);
    }

    if (averageSession > 0) {
      insights.push(`Average focus session: ${averageSession} minutes.`);
    }

    if (peak.minutes > 0) {
      insights.push(`Peak study time: ${peak.label}.`);
    }

    const subjectAverages = {};
    completed.forEach((task) => {
      subjectAverages[task.subject] ||= [];
      subjectAverages[task.subject].push(taskStudyMinutes(task));
    });
    const averages = Object.entries(subjectAverages)
      .map(([subject, values]) => ({
        subject,
        average: values.reduce((sum, value) => sum + value, 0) / values.length
      }))
      .sort((a, b) => a.average - b.average);

    if (averages.length >= 2) {
      const fastest = averages[0];
      const slowest = averages[averages.length - 1];
      const fasterBy = Math.round(((slowest.average - fastest.average) / slowest.average) * 100);
      insights.push(`You complete ${fastest.subject} tasks ${fasterBy}% faster than ${slowest.subject} tasks.`);
    }

    if (!insights.length) {
      insights.push("Complete tasks or finish Pomodoro sessions to generate smart insights.");
    }

    return insights;
  }

  window.StudyAnalytics = {
    completedDataPoints,
    completionRate,
    subjectTotals,
    weeklyTrend,
    dailyStudyStreak,
    mostProductiveSubject,
    peakStudyWindow,
    smartInsights,
    sameDate
  };
})();
