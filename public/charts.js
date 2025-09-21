let cpuChart, ramChart;

function initCharts() {
  const ctxCpu = document.getElementById('cpuChart').getContext('2d');
  cpuChart = new Chart(ctxCpu, {
    type: 'line',
    data: { labels: [], datasets: [{ label: 'CPU %', data: [], borderColor: 'red', fill: false }] },
    options: { scales: { y: { beginAtZero: true, max: 100 } } }
  });

  const ctxRam = document.getElementById('ramChart').getContext('2d');
  ramChart = new Chart(ctxRam, {
    type: 'line',
    data: { labels: [], datasets: [{ label: 'RAM %', data: [], borderColor: 'blue', fill: false }] },
    options: { scales: { y: { beginAtZero: true, max: 100 } } }
  });
}

window.onload = initCharts;
