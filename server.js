const express = require('express');
const cors = require('cors');
const path = require('path');
const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

let latestGps = {
  lat: 13.736717,
  lng: 100.523186,
  speed: 0,
  alt: 0,
  sats: 0,
  hdop: 99.9,
  wifi: "Waiting...",
  valid: false,
  time: "Waiting for ESP32-C3..."
};
let trackHistory = [];

app.post('/api/gps', (req, res) => {
  const data = req.body;
  if (data && typeof data.lat === 'number' && typeof data.lng === 'number') {
    latestGps = data;
    if (data.valid) {
      // บันทึกจุดลงประวัติเมื่อเคลื่อนที่ (>= 1.5 km/h) หรือเป็นจุดแรก
      if (data.speed >= 1.5 || trackHistory.length === 0) {
        trackHistory.push({
          lat: data.lat,
          lng: data.lng,
          speed: data.speed,
          alt: data.alt,
          sats: data.sats,
          time: data.time
        });
        if (trackHistory.length > 2000) trackHistory.shift();
      }
    }
    res.status(200).json({ status: 'ok' });
  } else {
    res.status(400).json({ error: 'Invalid GPS payload' });
  }
});

app.get('/api/gps', (req, res) => {
  res.json({ current: latestGps, history: trackHistory });
});

app.post('/api/clear', (req, res) => {
  trackHistory = [];
  res.json({ status: 'cleared' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`GPS Dashboard running on port ${PORT}`));
