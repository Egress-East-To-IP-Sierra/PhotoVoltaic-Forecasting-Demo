const express = require('express');

// Uncomment this only if your Node version is below 18
const fetch = require('node-fetch');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

function validateNumber(value, name) {
  const num = Number(value);
  if (!Number.isFinite(num)) {
    throw new Error('Invalid ' + name);
  }
  return num;
}

app.get('/api/forecast', async (req, res) => {
  try {
    const lat = validateNumber(req.query.lat, 'latitude');
    const lon = validateNumber(req.query.lon, 'longitude');
    const tilt = validateNumber(req.query.tilt || 12, 'tilt');
    const azimuth = validateNumber(req.query.azimuth || 180, 'azimuth');
    const kwp = validateNumber(req.query.kwp || 249, 'kwp');

    const apiUrl =
      'https://api.forecast.solar/estimate/' +
      lat + '/' +
      lon + '/' +
      tilt + '/' +
      azimuth + '/' +
      kwp;

    const response = await fetch(apiUrl, {
      headers: {
        Accept: 'application/json',
        'User-Agent': 'pv-forecast-demo/1.0'
      }
    });

    if (!response.ok) {
      const text = await response.text();
      return res.status(response.status).json({
        error: 'Forecast.Solar request failed',
        details: text.slice(0, 500)
      });
    }

    const data = await response.json();
    const watts = (data && data.result && data.result.watts) ? data.result.watts : {};

    const hourly = Object.entries(watts)
      .map(function ([timestamp, wattsValue]) {
        const pvKw = Number(wattsValue) / 1000;
        const pvKwh = pvKw * 1.0;

        return {
          timestamp: timestamp,
          watts: Number(wattsValue),
          pvKw: pvKw,
          pvKwh: pvKwh
        };
      })
      .sort(function (a, b) {
        return new Date(a.timestamp) - new Date(b.timestamp);
      });

    const dailyMap = new Map();

    for (const row of hourly) {
      const day = row.timestamp.slice(0, 10);
      dailyMap.set(day, (dailyMap.get(day) || 0) + row.pvKwh);
    }

    const daily = Array.from(dailyMap.entries()).map(function ([date, pvKwhTotal]) {
      return {
        date: date,
        pvKwhTotal: Number(pvKwhTotal.toFixed(2))
      };
    });

    res.json({
      site: { lat, lon, tilt, azimuth, kwp },
      hourly,
      daily
    });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.get('/', function (_req, res) {
  res.type('html').send(`
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>PV Forecast Demo</title>
  <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
  <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
  <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
  <style>
    body { font-family: Arial, sans-serif; margin: 0; background: #f7f7f7; color: #222; }
    .container { max-width: 1100px; margin: 0 auto; padding: 24px; }
    .card { background: #fff; border-radius: 14px; padding: 20px; box-shadow: 0 2px 10px rgba(0,0,0,.08); margin-bottom: 20px; }
    h1 { margin-top: 0; }
    form { display: grid; grid-template-columns: repeat(6, minmax(110px, 1fr)); gap: 12px; align-items: end; }
    label { display: block; font-size: 12px; margin-bottom: 6px; font-weight: 600; }
    input, button { width: 100%; padding: 10px 12px; border-radius: 10px; border: 1px solid #ccc; box-sizing: border-box; }
    button { cursor: pointer; font-weight: 700; }
    #map { height: 420px; border-radius: 14px; overflow: hidden; }
    .summary { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; }
    .metric { background: #fafafa; border: 1px solid #e9e9e9; border-radius: 12px; padding: 14px; }
    .metric .label { font-size: 12px; color: #666; }
    .metric .value { font-size: 24px; font-weight: 700; margin-top: 6px; }
    .error { color: #b00020; font-weight: 600; min-height: 24px; }
    @media (max-width: 900px) {
      form { grid-template-columns: repeat(2, minmax(120px, 1fr)); }
      .summary { grid-template-columns: 1fr; }
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="card">
      <h1>PV Forecast Demo</h1>
      <p>Enter a latitude and longitude to fetch Forecast.Solar hourly PV output, convert it to kWh, and visualize it on a map and chart. You can also click directly on the map to update the forecast for that location.</p>
      <form id="forecast-form">
        <div>
          <label for="lat">Latitude</label>
          <input id="lat" name="lat" type="number" step="any" value="28.379189" required />
        </div>
        <div>
          <label for="lon">Longitude</label>
          <input id="lon" name="lon" type="number" step="any" value="-81.526272" required />
        </div>
        <div>
          <label for="tilt">Tilt</label>
          <input id="tilt" name="tilt" type="number" step="any" value="12" required />
        </div>
        <div>
          <label for="azimuth">Azimuth</label>
          <input id="azimuth" name="azimuth" type="number" step="any" value="180" required />
        </div>
        <div>
          <label for="kwp">System kWp</label>
          <input id="kwp" name="kwp" type="number" step="any" value="249" required />
        </div>
        <div>
          <button type="submit">Run Forecast</button>
        </div>
      </form>
      <p class="error" id="error"></p>
    </div>

    <div class="card">
      <div class="summary">
        <div class="metric"><div class="label">Today PV Energy</div><div class="value" id="today-kwh">--</div></div>
        <div class="metric"><div class="label">Tomorrow PV Energy</div><div class="value" id="tomorrow-kwh">--</div></div>
        <div class="metric"><div class="label">Peak Hourly Power</div><div class="value" id="peak-kw">--</div></div>
      </div>
    </div>

    <div class="card"><div id="map"></div></div>
    <div class="card"><canvas id="pvChart"></canvas></div>
  </div>

  <script>
    const map = L.map('map').setView([28.379189, -81.526272], 12);

    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap contributors'
    }).addTo(map);

    let marker = L.marker([28.379189, -81.526272]).addTo(map);
    let clickCircle = L.circle([28.379189, -81.526272], { radius: 500, fillOpacity: 0.08 }).addTo(map);
    let chart;

    async function runForecast(event) {
      if (event) event.preventDefault();

      const errorEl = document.getElementById('error');
      errorEl.textContent = '';

      const params = new URLSearchParams({
        lat: document.getElementById('lat').value,
        lon: document.getElementById('lon').value,
        tilt: document.getElementById('tilt').value,
        azimuth: document.getElementById('azimuth').value,
        kwp: document.getElementById('kwp').value
      });

      try {
        const response = await fetch('/api/forecast?' + params.toString());
        const payload = await response.json();

        if (!response.ok) {
          throw new Error(payload.details || payload.error || 'Request failed');
        }

        const site = payload.site;
        const hourly = payload.hourly;
        const daily = payload.daily;

        const lat = Number(site.lat);
        const lon = Number(site.lon);

        map.setView([lat, lon], 12);
        marker.setLatLng([lat, lon]);
        clickCircle.setLatLng([lat, lon]);
        marker.bindPopup(
          'Lat: ' + lat.toFixed(5) +
          '<br>Lon: ' + lon.toFixed(5) +
          '<br>System: ' + site.kwp + ' kWp'
        ).openPopup();

        const labels = hourly.map(function (row) {
          const d = new Date(row.timestamp);
          return d.toLocaleString();
        });

        const dataKwh = hourly.map(function (row) {
          return row.pvKwh;
        });

        const peakKw = Math.max.apply(null, hourly.map(function (row) {
          return row.pvKw;
        }).concat([0]));

        document.getElementById('peak-kw').textContent = peakKw.toFixed(1) + ' kW';
        document.getElementById('today-kwh').textContent = daily[0] ? daily[0].pvKwhTotal.toFixed(1) + ' kWh' : '--';
        document.getElementById('tomorrow-kwh').textContent = daily[1] ? daily[1].pvKwhTotal.toFixed(1) + ' kWh' : '--';

        const ctx = document.getElementById('pvChart');

        if (chart) {
          chart.destroy();
        }

        chart = new Chart(ctx, {
          type: 'line',
          data: {
            labels: labels,
            datasets: [{
              label: 'PV Energy (kWh per hour)',
              data: dataKwh,
              borderWidth: 2,
              tension: 0.25,
              fill: false
            }]
          },
          options: {
            responsive: true,
            plugins: {
              legend: { display: true }
            },
            scales: {
              x: { ticks: { maxRotation: 60, minRotation: 45 } },
              y: { title: { display: true, text: 'kWh' } }
            }
          }
        });
      } catch (error) {
        errorEl.textContent = error.message;
      }
    }

    document.getElementById('forecast-form').addEventListener('submit', runForecast);

    map.on('click', function (e) {
      const lat = e.latlng.lat;
      const lng = e.latlng.lng;
      document.getElementById('lat').value = lat.toFixed(6);
      document.getElementById('lon').value = lng.toFixed(6);
      runForecast();
    });

    runForecast();
  </script>
</body>
</html>
  `);
});

app.listen(PORT, function () {
  console.log('PV forecast app running on http://localhost:' + PORT);
});