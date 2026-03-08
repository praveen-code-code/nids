# 🛡️ Network Intrusion Detection System (NIDS)
### Final Year Project | React + Flask + PostgreSQL

---

## 📁 Project Structure

```
nids/
├── backend/                    # Flask API Server
│   ├── app.py                  # Main entry point
│   ├── config.py               # Configuration
│   ├── database.py             # DB setup (SQLAlchemy)
│   ├── models.py               # DB Models: User, Alert, Traffic, MLModel
│   ├── requirements.txt        # Python dependencies
│   ├── setup.sql               # PostgreSQL setup
│   ├── routes/
│   │   ├── auth.py             # Login, Register, /me
│   │   ├── dashboard.py        # Stats, Charts, Timeline
│   │   ├── alerts.py           # CRUD alerts, resolve, investigate
│   │   ├── traffic.py          # Traffic logs + ML analysis
│   │   └── reports.py          # Summary reports
│   └── utils/
│       └── seed.py             # Demo data seeder
│
└── frontend/                   # React + Vite
    ├── index.html
    ├── vite.config.js
    ├── package.json
    └── src/
        ├── main.jsx            # React entry
        └── App.jsx             # Full app (Login, Dashboard, Alerts, Traffic, Reports)
```

---

## 🚀 Setup & Run

### Prerequisites
- Python 3.10+
- Node.js 18+
- PostgreSQL 14+

---

### 1. PostgreSQL Setup

```bash
# Login to PostgreSQL
psql -U postgres

# Run the setup script
\i backend/setup.sql

# Or manually:
CREATE DATABASE nids_db;
```

---

### 2. Backend (Flask)

```bash
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate        # Linux/Mac
# OR
venv\Scripts\activate           # Windows

# Install dependencies
pip install -r requirements.txt

# Set environment variables (optional - defaults work for dev)
export DATABASE_URL="postgresql://postgres:password@localhost:5432/nids_db"
export SECRET_KEY="your-secret-key"
export JWT_SECRET_KEY="your-jwt-secret"

# Run the server (auto-creates tables + seeds demo data)
python app.py
```

Backend runs on: **http://localhost:5000**

---

### 3. Frontend (React + Vite)

```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

Frontend runs on: **http://localhost:3000**

---

## 🔐 Demo Credentials

| Username  | Password    | Role      |
|-----------|-------------|-----------|
| admin     | admin123    | Admin     |
| analyst   | analyst123  | Analyst   |

---

## 📡 API Endpoints

### Auth
| Method | Endpoint          | Description        |
|--------|-------------------|--------------------|
| POST   | /api/auth/login   | Login              |
| POST   | /api/auth/register| Register           |
| GET    | /api/auth/me      | Get current user   |

### Dashboard
| Method | Endpoint                          | Description              |
|--------|-----------------------------------|--------------------------|
| GET    | /api/dashboard/stats              | System stats             |
| GET    | /api/dashboard/alerts-timeline    | 24h alerts               |
| GET    | /api/dashboard/attack-types       | Attack type breakdown    |
| GET    | /api/dashboard/severity-distribution | Severity chart        |
| GET    | /api/dashboard/traffic-stats      | 7-day traffic            |
| GET    | /api/dashboard/top-attackers      | Top attacker IPs         |
| GET    | /api/dashboard/models             | ML models list           |

### Alerts
| Method | Endpoint                        | Description              |
|--------|---------------------------------|--------------------------|
| GET    | /api/alerts/                    | List alerts (paginated)  |
| GET    | /api/alerts/:id                 | Alert details            |
| PUT    | /api/alerts/:id/resolve         | Resolve alert            |
| PUT    | /api/alerts/:id/investigate     | Mark investigating       |
| PUT    | /api/alerts/bulk-resolve        | Bulk resolve             |

### Traffic
| Method | Endpoint              | Description              |
|--------|-----------------------|--------------------------|
| GET    | /api/traffic/         | List traffic logs        |
| POST   | /api/traffic/analyze  | ML-based analysis        |
| GET    | /api/traffic/protocols| Protocol statistics      |

### Reports
| Method | Endpoint              | Description              |
|--------|-----------------------|--------------------------|
| GET    | /api/reports/summary  | Weekly summary report    |

---

## 🧠 ML Detection Features

The system simulates a machine learning pipeline that:
- Analyzes network packets for anomalies
- Returns confidence scores (0-100%)
- Classifies attack types: DDoS, Port Scan, SQL Injection, Brute Force, XSS, etc.
- Provides action recommendations: Block IP / Monitor / Normal

### Supported ML Models in DB
1. **Random Forest v2.1** — 96.7% accuracy (active)
2. **LSTM Neural Network** — 94.3% accuracy
3. **Isolation Forest** — 89.1% accuracy
4. **SVM Classifier** — 91.2% accuracy

---

## 🗄️ Database Models

| Model           | Key Fields                                         |
|-----------------|-----------------------------------------------------|
| `User`          | username, email, role, password_hash               |
| `Alert`         | src_ip, dst_ip, attack_type, severity, status, ml_confidence |
| `NetworkTraffic`| bytes_in/out, packets, protocol, is_anomaly        |
| `MLModel`       | algorithm, accuracy, precision, recall, f1_score   |

---

## 🖥️ Pages

| Page       | Description                                          |
|------------|------------------------------------------------------|
| Login      | JWT authentication                                   |
| Dashboard  | Stats, 6 interactive charts, top attackers, ML models|
| Alerts     | Paginated table, filters, resolve/investigate actions|
| Traffic    | Live traffic + ML analyzer form                      |
| Reports    | Weekly summary, charts, executive summary            |

---

## 🛠️ Tech Stack

| Layer     | Technology                          |
|-----------|-------------------------------------|
| Frontend  | React 18, Vite, Recharts            |
| Backend   | Flask 3, Flask-JWT-Extended         |
| Database  | PostgreSQL + SQLAlchemy             |
| Auth      | JWT Bearer Tokens                   |
| ML        | scikit-learn (simulated pipeline)   |
| Charts    | Recharts (Area, Bar, Pie, Line)     |

---

## 📊 Demo Data

On first startup, the seeder automatically creates:
- **2 users** (admin + analyst)
- **200 alerts** with random attack types, IPs, severities
- **500 network traffic records**
- **4 ML model entries** with accuracy metrics

---

*Built as a Final Year B.Tech/B.E. project in Network Security & Machine Learning*
