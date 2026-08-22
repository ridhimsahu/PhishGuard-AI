# PHISHGUARD AI — Enterprise Phishing Detection & Browser Protection Platform

PhishGuard is an enterprise-grade AI/ML cybersecurity platform and browser defense ecosystem designed to protect users and organizations from zero-day phishing attacks, deceptive brand impersonation, and malicious newly registered domains (NRDs).

---

## 🌟 Key Capabilities

1. **Full 11-Stage Security Inspection Pipeline**:
   - `URL Validation` → `Domain Analysis` → `WHOIS Intelligence` → `DNS Analysis` → `SSL/TLS Check` → `Feature Extraction` → `HTML Content Analysis` → `Brand Similarity` → `Screenshot Analysis` → `AI/ML Prediction` → `Risk Calculation`
2. **Radial Phishing Probability Dial**: Real-time score with risk-state adaptation (Safe, Suspicious, Critical Phishing).
3. **AI Decision Pathway Timeline**: Visual inspection flow explaining exact neural classification decisions.
4. **20 Dedicated SOC Operations & Defense Modules**:
   - **MAIN**: Command Center Dashboard, URL Scanner, Scan History
   - **INTELLIGENCE**: Newly Registered Domains (NRD), Threat Intel Feed, AI Analysis Lab, Brand Impersonation Detector, Global Threat Map
   - **ANALYSIS**: Website Comparison Lab, Content & HTML Structure Analysis, Visual Similarity Lab, Batch Scanner
   - **REPORTS**: Executive Security Reports, Export Center (PDF, CSV, JSON, Print)
   - **SYSTEM**: Notifications, Settings, Help & Documentation, Analyst Profile
   - **EXCLUSIVE**: 🧩 PhishGuard Browser Extension (v2.1.0), 🛡️ Browser Protection Monitor
5. **Production Chrome / Chromium Extension (`PhishGuard Link Scanner v2.1.0`)**:
   - Manifest V3 architecture
   - Background service worker, content script link inspectors, popup UI, and options management
   - In-page zero-day threat warning overlay injection
   - Configurable detection sensitivity, whitelist/blacklist rules, and desktop threat alerts
6. **On-Device Autonomous ML Heuristic Failover**: Seamless sub-second response in all environments.

---

## 🚀 Quick Start Guide

### 1. Web Application:
Open `frontend/index.html` or `frontend/dashboard.html` in any web browser.

### 2. Loading the Browser Extension in Chrome / Edge / Brave:
1. Open `chrome://extensions` or `edge://extensions` in your browser URL bar.
2. Enable **Developer mode** (top-right toggle).
3. Click **Load unpacked**.
4. Select the `extension/` directory from this project.
5. Pin **PhishGuard Link Scanner** to your toolbar!

### 3. Full-Stack Setup (Python + Flask):
```bash
# 1. Install dependencies
pip install -r requirements.txt

# 2. Run Flask API
python -m backend.app
```

### 4. Docker Deployment:
```bash
docker-compose up --build
```
Open `http://localhost` for the frontend and `http://localhost:5000` for the backend API.
