# Network Guardian 🛡️ — SOC Operations Center

Network Guardian is a complete Intrusion Detection & Prevention System (IDS/IPS) dashboard. It aggregates security incidents in real-time, assesses threat levels, predicts attacker behavior, and takes proactive steps to block malicious hosts.

## Project Structure
```
project/
├── backend/                  # Express.js Server
│   ├── models/               # Mongoose Schemas (User, Incident)
│   ├── sniffer/              # Python Packet Sniffer (bridge_sniffer.py)
│   ├── .env                  # Environment Variables Configuration
│   ├── attack_simulator.js   # CLI Attack Simulation Script
│   └── server.js             # Core API, Event Streams (SSE), and Novel Features
│
└── frontend/                 # React SPA (Create React App)
    ├── src/
    │   ├── App.js            # Main Orchestrating Component
    │   ├── index.css         # Styling Tokens & Responsive Breakpoints
    │   └── components/       # UI Components (Map, Charts, Modals, Feed, etc.)
```

## Features
- **Real-Time Feed**: Powered by Server-Sent Events (SSE) to deliver instant updates.
- **Dynamic World Attack Map**: Clustered global coordinates displaying traffic origins based on theme selection.
- **5 Novel Threat Assessment Algorithms**:
  1. *Behavioral Profile Classifier*: Identifies patterns like Night Owl, Persistent Stalker, Escalator, etc.
  2. *Block Resistance Engine*: Analyzes return delay to apply adaptive block timers.
  3. *Statistical Next Attack Predictor*: Calculates expected return windows and confidence levels.
  4. *Rhythm Heat Signature Fingerprinting*: Visualizes packet speed and volume trends.
  5. *Dead Zone Detector*: Watches for sync timers between block release and return.
- **Windows Firewall Integration**: Automates netsh rules to black-list IPs.
- **Fully Responsive Dashboard**: Fluid design system matching Dark, Light, or System preferences.

## Setup & Running

### 1. Prerequisites
- Node.js (v18+)
- MongoDB (running locally on port 27017 or custom uri)
- Python (v3 with `scapy` and `requests` installed - for sniffer bridge)

### 2. Configuration
Copy values to `/backend/.env` (created automatically with defaults):
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/network_guardian
JWT_SECRET=ng_s3cur3_k3y_ch4ng3_1n_pr0duct10n_2026
ADMIN_USERNAME=admin
ADMIN_PASSWORD=admin123
```

### 3. Launching backend
```bash
cd backend
npm install
npm start
```

### 4. Launching frontend
```bash
cd frontend
npm install
npm start
```

### 5. Simulate Traffic
- Run `node backend/attack_simulator.js` in a terminal window to spawn menu-driven CLI simulator attacks.
- Or use the "Attack Simulator" control panel on the right sidebar of the frontend.
