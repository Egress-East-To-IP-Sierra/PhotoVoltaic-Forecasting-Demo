# PhotoVoltaic-Forecasting-Demo
Enter a latitude and longitude to fetch Forecast.Solar hourly PV output, convert it to kWh, and visualize it on a map and chart. You can also click directly on the map to update the forecast for that location.

# Solar PV Forecast Map App

An interactive Node.js application that generates **solar PV energy forecasts** for any geographic location using the **Forecast.Solar API**.

Users can:

- Enter **latitude and longitude**
- Click **anywhere on the map**
- View **hourly PV energy forecasts**
- Visualize results in a **dynamic chart**
- See site location on an **interactive map**

The application converts **solar power forecasts into energy estimates (kWh)** and presents them in an intuitive visualization.

---

# Overview

This project demonstrates a lightweight architecture for building **solar forecasting tools** that can be used for:

- PV feasibility analysis
- energy forecasting
- grid draw optimization
- EV charging scheduling
- battery dispatch planning

The system uses the **Forecast.Solar free API tier**, which provides hourly solar production estimates for the current day and next day.

---

# Architecture
Browser (Leaflet + Chart.js)
│
│ HTTP
▼
Node.js Express Server
│
│ REST request
▼
Forecast.Solar API
│
│ JSON response
▼
Server converts W → kWh
│
▼
Frontend chart + map update

### Key Components

| Component | Purpose |
|--------|--------|
| Node.js | backend server |
| Express | REST endpoint |
| Forecast.Solar | PV forecast provider |
| Leaflet | interactive map |
| Chart.js | PV energy visualization |

---

# Features

- Interactive **map click forecasting**
- Manual **lat / lon input**
- Hourly **PV power → energy conversion**
- Daily energy totals
- Interactive **PV production chart**
- Lightweight **single-file server architecture**

---

# Example Use Cases

- Solar site feasibility
- EV fleet charging optimization
- Energy management system prototypes
- Solar forecasting education
- renewable energy visualization tools

---

# Installation

## Requirements

- Node.js **14+**
- npm

Check Node version:
node -v

---

## Clone the Repository
git clone https://github.com/yourusername/solar-forecast-app.git

cd solar-forecast-app

---

## Install Dependencies
npm install express
npm install node-fetch@2


Node 14 requires **node-fetch v2** for server-side HTTP requests.

---

# Running the Application

Start the server:

node app.js


Open the application in your browser:

http://localhost:3000


---

# Limitations

Forecast.Solar free tier includes:

| Feature | Availability |
|-------|-------|
| Hourly forecasts | ✓ |
| Today + tomorrow forecast | ✓ |
| API key required | No |
| Sub-hour intervals | No |
| Long range forecasts | No |

For production energy management systems, higher resolution and longer forecast horizons may be required.

---

# Security Notes

This prototype intentionally contains **no API keys**.

If integrating commercial forecast providers such as:

- Solcast
- Meteomatics
- Tomorrow.io

API credentials should be stored in **environment variables**, not directly in the codebase.

---

# Roadmap

Potential enhancements:

- battery dispatch simulation
- grid tariff optimization
- multi-day forecasting
- EV charging optimization
- solar + load forecasting
- improved site modeling
- caching forecast results
- Docker deployment
- cloud hosting

---

# License

MIT License

---

# Acknowledgements

Solar production estimates provided by:

Forecast.Solar  
https://forecast.solar

Map tiles provided by:

OpenStreetMap  
https://www.openstreetmap.org

Visualization libraries:

Leaflet  
https://leafletjs.com

Chart.js  
https://www.chartjs.org




