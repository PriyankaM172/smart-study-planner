(function () {
  let subjectChart;
  let weeklyChart;

  function ensureChartJs() {
    return typeof Chart !== "undefined";
  }

  function renderSubjectChart(canvas, totals) {
    if (!ensureChartJs()) {
      return;
    }

    const labels = Object.keys(totals);
    const values = Object.values(totals);

    if (subjectChart) {
      subjectChart.destroy();
    }

    subjectChart = new Chart(canvas, {
      type: "bar",
      data: {
        labels: labels.length ? labels : ["No data"],
        datasets: [{
          label: "Minutes",
          data: values.length ? values : [0],
          backgroundColor: ["#2563eb", "#0f9f8f", "#d97706", "#7c3aed", "#dc2626"]
        }]
      },
      options: {
        responsive: true,
        plugins: {
          legend: { display: false }
        },
        scales: {
          y: { beginAtZero: true }
        }
      }
    });
  }

  function renderWeeklyChart(canvas, trend) {
    if (!ensureChartJs()) {
      return;
    }

    const labels = Object.keys(trend);
    const values = Object.values(trend);

    if (weeklyChart) {
      weeklyChart.destroy();
    }

    weeklyChart = new Chart(canvas, {
      type: "line",
      data: {
        labels,
        datasets: [{
          label: "Study minutes",
          data: values,
          borderColor: "#0f9f8f",
          backgroundColor: "rgba(15, 159, 143, 0.15)",
          fill: true,
          tension: 0.35
        }]
      },
      options: {
        responsive: true,
        plugins: {
          legend: { display: false }
        },
        scales: {
          y: { beginAtZero: true }
        }
      }
    });
  }

  window.StudyCharts = {
    renderSubjectChart,
    renderWeeklyChart
  };
})();
