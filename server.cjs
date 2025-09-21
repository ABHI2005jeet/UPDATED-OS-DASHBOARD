const express = require('express');
const si = require('systeminformation');
const fs = require('fs');
const path = require('path');
const cron = require('node-cron');

const app = express();
const PORT = 3000;

// Serve static files
app.use(express.static(path.join(__dirname, 'public')));

// API: System stats
app.get('/api/stats', async (req, res) => {
  try {
    const cpu = await si.currentLoad();
    const mem = await si.mem();
    const battery = await si.battery();
    const disk = await si.fsSize();
    const gpu = await si.graphics();

    res.json({
      cpu: cpu.currentLoad.toFixed(2),
      ram: ((mem.active / mem.total) * 100).toFixed(2),
      battery: battery.hasBattery ? battery.percent : 'N/A',
      ssd: disk.map(d => ({ fs: d.fs, used: d.used, size: d.size, use: d.use })),
      gpu: gpu.controllers.map(g => ({ model: g.model, utilization: g.utilizationGpu })),
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// API: Top 5 CPU processes
app.get('/api/processes', async (req, res) => {
  const processes = await si.processes();
  const top = processes.list
    .sort((a, b) => b.pcpu - a.pcpu)
    .slice(0, 5)
    .map(p => ({ pid: p.pid, name: p.name, cpu: p.pcpu, mem: p.pmem }));
  res.json(top);
});

// API: Logs
app.get('/api/logs', (req, res) => {
  const logFile = path.join(__dirname, 'logs', 'resource.log');
  if (!fs.existsSync(logFile)) return res.json([]);
  const lines = fs.readFileSync(logFile, 'utf-8').trim().split('\n');
  res.json(lines.slice(-50)); // last 50 lines
});

// Cron job: log stats every 1 min
cron.schedule('* * * * *', async () => {
  const cpu = await si.currentLoad();
  const mem = await si.mem();
  const battery = await si.battery();
  const disk = await si.fsSize();

  const log = `[${new Date().toLocaleString()}] CPU: ${cpu.currentLoad.toFixed(2)}% | RAM: ${((mem.active / mem.total)*100).toFixed(2)}% | Battery: ${battery.hasBattery ? battery.percent : 'N/A'}% | SSD: ${disk.map(d => `${d.fs}:${d.use.toFixed(2)}%`).join(', ')}`;
  
  fs.appendFileSync(path.join(__dirname, 'logs', 'resource.log'), log + '\n');
});

app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
