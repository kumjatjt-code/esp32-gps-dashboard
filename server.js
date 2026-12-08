const express = require('express');
const cors = require('cors');
const path = require('path');
const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// เก็บข้อมูลล่าสุดและประวัติเส้นทาง 500 จุดล่าสุดในหน่วยความจำ
let latestGps = {
  lat: 12.9228,
  lng: 101.0105,
  speed: 0,
  alt: 0,
  sats: 0,
  valid: false,
  time: "Waiting for ESP32-C3..."
};
let trackHistory = [];

// รับข้อมูลจาก ESP32-C3
app.post('/api/gps', (req, res) => {
  const data = req.body;
  if (data && typeof data.lat === 'number' && typeof data.lng === 'number') {
    latestGps = data;
    if (data.valid) {
      trackHistory.push([data.lat, data.lng]);
      if (trackHistory.length > 500) trackHistory.shift();
    }
    res.status(200).json({ status: 'ok' });
  } else {
    res.status(400).json({ error: 'Invalid GPS payload' });
  }
});

// ส่งข้อมูลให้หน้าเว็บ Dashboard
app.get('/api/gps', (req, res) => {
  res.json({ current: latestGps, history: trackHistory });
});

// ปุ่มล้างเส้นทางบนแผนที่
app.post('/api/clear', (req, res) => {
  trackHistory = [];
  res.json({ status: 'cleared' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`GPS Dashboard running on port ${PORT}`));
