const cpuEl = document.getElementById('cpu');
const ramEl = document.getElementById('ram');
const batteryEl = document.getElementById('battery');
const ssdEl = document.getElementById('ssdList');
const gpuEl = document.getElementById('gpuList');
const topEl = document.getElementById('topProcesses');
const logArea = document.getElementById('logArea');
const themeToggle = document.getElementById('themeToggle');

themeToggle.addEventListener('click', () => document.body.classList.toggle('dark'));

async function fetchStats() {
  const res = await fetch('/api/stats');
  const data = await res.json();

  cpuEl.textContent = data.cpu + '%';
  ramEl.textContent = data.ram + '%';
  batteryEl.textContent = data.battery + '%';

  ssdEl.innerHTML = '';
  data.ssd.forEach(d => ssdEl.innerHTML += `<li>${d.fs}: ${d.use.toFixed(2)}%</li>`);

  gpuEl.innerHTML = '';
  data.gpu.forEach(g => gpuEl.innerHTML += `<li>${g.model}: ${g.utilization || 0}%</li>`);

  // Update charts
  const now = new Date().toLocaleTimeString();
  if(cpuChart.data.labels.length > 20) { cpuChart.data.labels.shift(); cpuChart.data.datasets[0].data.shift(); }
  cpuChart.data.labels.push(now); cpuChart.data.datasets[0].data.push(data.cpu); cpuChart.update();

  if(ramChart.data.labels.length > 20) { ramChart.data.labels.shift(); ramChart.data.datasets[0].data.shift(); }
  ramChart.data.labels.push(now); ramChart.data.datasets[0].data.push(data.ram); ramChart.update();

  // Alerts
  if(data.cpu > 90) alert('CPU usage high!');
  if(data.ram > 80) alert('RAM usage high!');
  if(data.battery !== 'N/A' && data.battery < 20) alert('Battery low!');
}

async function fetchProcesses() {
  const res = await fetch('/api/processes');
  const processes = await res.json();
  topEl.innerHTML = '';
  processes.forEach(p => topEl.innerHTML += `<li>${p.name} (PID: ${p.pid}) - CPU: ${p.cpu}%</li>`);
}

async function fetchLogs() {
  const res = await fetch('/api/logs');
  const logs = await res.json();
  logArea.value = logs.join('\n');
}

setInterval(fetchStats, 3000);
setInterval(fetchProcesses, 5000);
setInterval(fetchLogs, 10000);

fetchStats(); fetchProcesses(); fetchLogs();

