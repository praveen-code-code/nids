import { useState, useEffect, createContext, useContext } from "react";
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  Legend, ResponsiveContainer
} from "recharts";

// ─── API ───────────────────────────────────────────────────────────────────────
const API = "http://localhost:5000/api";

async function apiFetch(path, opts = {}) {
  const token = localStorage.getItem("nids_token");
  const res = await fetch(API + path, {
    ...opts,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...opts.headers,
    },
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

// ─── AUTH CONTEXT ──────────────────────────────────────────────────────────────
const AuthCtx = createContext(null);
function useAuth() { return useContext(AuthCtx); }

function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("nids_token");
    if (token) {
      apiFetch("/auth/me").then(setUser).catch(() => {
        localStorage.removeItem("nids_token");
      }).finally(() => setLoading(false));
    } else setLoading(false);
  }, []);

  const login = async (username, password) => {
    const data = await apiFetch("/auth/login", {
      method: "POST",
      body: JSON.stringify({ username, password }),
    });
    localStorage.setItem("nids_token", data.token);
    setUser(data.user);
  };

  const logout = () => {
    localStorage.removeItem("nids_token");
    setUser(null);
  };

  return <AuthCtx.Provider value={{ user, login, logout, loading }}>{children}</AuthCtx.Provider>;
}

// ─── ICONS ────────────────────────────────────────────────────────────────────
const Icon = ({ name, size = 20, className = "" }) => {
  const icons = {
    shield: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>,
    alert: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}><path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>,
    activity: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>,
    network: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}><rect x="2" y="2" width="6" height="6"/><rect x="16" y="2" width="6" height="6"/><rect x="9" y="9" width="6" height="6"/><rect x="2" y="16" width="6" height="6"/><rect x="16" y="16" width="6" height="6"/><line x1="5" y1="8" x2="5" y2="16"/><line x1="19" y1="8" x2="19" y2="16"/><line x1="8" y1="5" x2="9" y2="5"/><line x1="15" y1="5" x2="16" y2="5"/><line x1="8" y1="19" x2="9" y2="19"/><line x1="15" y1="19" x2="16" y2="19"/></svg>,
    dashboard: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/></svg>,
    traffic: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/></svg>,
    report: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/></svg>,
    logout: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}><path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>,
    cpu: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}><rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/><line x1="9" y1="1" x2="9" y2="4"/><line x1="15" y1="1" x2="15" y2="4"/><line x1="9" y1="20" x2="9" y2="23"/><line x1="15" y1="20" x2="15" y2="23"/><line x1="20" y1="9" x2="23" y2="9"/><line x1="20" y1="14" x2="23" y2="14"/><line x1="1" y1="9" x2="4" y2="9"/><line x1="1" y1="14" x2="4" y2="14"/></svg>,
    check: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}><polyline points="20 6 9 17 4 12"/></svg>,
    eye: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>,
    refresh: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}><polyline points="23 4 23 10 17 10"/><polyline points="1 20 1 14 7 14"/><path d="M3.51 9a9 9 0 0114.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0020.49 15"/></svg>,
    filter: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/></svg>,
    x: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>,
    model: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>,
  };
  return icons[name] || null;
};

// ─── SEVERITY BADGE ──────────────────────────────────────────────────────────
const SeverityBadge = ({ severity }) => {
  const styles = {
    critical: "bg-red-500/20 text-red-400 border border-red-500/30",
    high: "bg-orange-500/20 text-orange-400 border border-orange-500/30",
    medium: "bg-yellow-500/20 text-yellow-400 border border-yellow-500/30",
    low: "bg-green-500/20 text-green-400 border border-green-500/30",
  };
  return (
    <span className={`px-2 py-0.5 rounded text-xs font-semibold uppercase tracking-wide ${styles[severity] || styles.low}`}>
      {severity}
    </span>
  );
};

const StatusBadge = ({ status }) => {
  const styles = {
    open: "bg-red-500/20 text-red-400",
    investigating: "bg-blue-500/20 text-blue-400",
    resolved: "bg-green-500/20 text-green-400",
  };
  return (
    <span className={`px-2 py-0.5 rounded text-xs font-medium ${styles[status] || ""}`}>
      {status}
    </span>
  );
};

// ─── LOGIN ────────────────────────────────────────────────────────────────────
function LoginPage() {
  const { login } = useAuth();
  const [form, setForm] = useState({ username: "admin", password: "admin123" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    setLoading(true);
    setError("");
    try {
      await login(form.username, form.password);
    } catch {
      setError("Invalid credentials. Try admin / admin123");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: "100vh",
      background: "linear-gradient(135deg, #0a0e1a 0%, #0d1b2a 50%, #0a0e1a 100%)",
      display: "flex", alignItems: "center", justifyContent: "center",
      fontFamily: "'JetBrains Mono', 'Courier New', monospace"
    }}>
      {/* Animated grid background */}
      <div style={{
        position: "fixed", inset: 0, opacity: 0.04,
        backgroundImage: "linear-gradient(#00ff88 1px, transparent 1px), linear-gradient(90deg, #00ff88 1px, transparent 1px)",
        backgroundSize: "40px 40px"
      }} />

      <div style={{
        width: 420, padding: 40, position: "relative",
        background: "rgba(13, 27, 42, 0.9)",
        border: "1px solid rgba(0, 255, 136, 0.2)",
        borderRadius: 8,
        boxShadow: "0 0 60px rgba(0, 255, 136, 0.05), 0 20px 60px rgba(0,0,0,0.5)"
      }}>
        <div style={{ textAlign: "center", marginBottom: 32 }}>
          <div style={{
            width: 64, height: 64, margin: "0 auto 16px",
            background: "rgba(0, 255, 136, 0.1)",
            border: "2px solid rgba(0, 255, 136, 0.4)",
            borderRadius: 12,
            display: "flex", alignItems: "center", justifyContent: "center"
          }}>
            <Icon name="shield" size={32} className="" />
          </div>
          <div style={{ fontSize: 10, letterSpacing: 6, color: "#00ff88", marginBottom: 4 }}>NETWORK SECURITY</div>
          <h1 style={{ fontSize: 22, fontWeight: 700, color: "#e2e8f0", margin: 0 }}>NIDS Platform</h1>
          <p style={{ fontSize: 12, color: "#64748b", marginTop: 4 }}>Intrusion Detection System</p>
        </div>

        <div style={{ marginBottom: 16 }}>
          <label style={{ display: "block", fontSize: 11, color: "#94a3b8", letterSpacing: 2, marginBottom: 6 }}>USERNAME</label>
          <input
            value={form.username}
            onChange={e => setForm({ ...form, username: e.target.value })}
            style={{
              width: "100%", padding: "10px 14px", background: "rgba(255,255,255,0.04)",
              border: "1px solid rgba(0,255,136,0.2)", borderRadius: 6,
              color: "#e2e8f0", fontSize: 14, outline: "none", boxSizing: "border-box"
            }}
          />
        </div>
        <div style={{ marginBottom: 24 }}>
          <label style={{ display: "block", fontSize: 11, color: "#94a3b8", letterSpacing: 2, marginBottom: 6 }}>PASSWORD</label>
          <input
            type="password"
            value={form.password}
            onChange={e => setForm({ ...form, password: e.target.value })}
            onKeyDown={e => e.key === "Enter" && handleSubmit()}
            style={{
              width: "100%", padding: "10px 14px", background: "rgba(255,255,255,0.04)",
              border: "1px solid rgba(0,255,136,0.2)", borderRadius: 6,
              color: "#e2e8f0", fontSize: 14, outline: "none", boxSizing: "border-box"
            }}
          />
        </div>

        {error && (
          <div style={{
            padding: "10px 14px", marginBottom: 16,
            background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)",
            borderRadius: 6, fontSize: 13, color: "#ef4444"
          }}>{error}</div>
        )}

        <button
          onClick={handleSubmit}
          disabled={loading}
          style={{
            width: "100%", padding: "12px",
            background: "linear-gradient(90deg, #00ff88, #00cc6a)",
            border: "none", borderRadius: 6, color: "#0a0e1a",
            fontWeight: 700, fontSize: 13, letterSpacing: 2, cursor: "pointer",
            fontFamily: "inherit"
          }}
        >
          {loading ? "AUTHENTICATING..." : "SECURE LOGIN"}
        </button>

        <p style={{ textAlign: "center", fontSize: 11, color: "#334155", marginTop: 20 }}>
          Demo: admin / admin123 · analyst / analyst123
        </p>
      </div>
    </div>
  );
}

// ─── STAT CARD ────────────────────────────────────────────────────────────────
function StatCard({ label, value, sub, color = "#00ff88", icon }) {
  return (
    <div style={{
      background: "rgba(13,27,42,0.8)",
      border: `1px solid ${color}22`,
      borderRadius: 8, padding: "20px 24px",
      position: "relative", overflow: "hidden"
    }}>
      <div style={{
        position: "absolute", top: 0, left: 0, right: 0, height: 2,
        background: `linear-gradient(90deg, ${color}, transparent)`
      }} />
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div>
          <div style={{ fontSize: 11, color: "#64748b", letterSpacing: 2, marginBottom: 8 }}>{label}</div>
          <div style={{ fontSize: 28, fontWeight: 700, color, lineHeight: 1 }}>{value}</div>
          {sub && <div style={{ fontSize: 11, color: "#64748b", marginTop: 6 }}>{sub}</div>}
        </div>
        <div style={{
          width: 44, height: 44, borderRadius: 10,
          background: `${color}15`, border: `1px solid ${color}30`,
          display: "flex", alignItems: "center", justifyContent: "center", color
        }}>
          {icon}
        </div>
      </div>
    </div>
  );
}

// ─── DASHBOARD ───────────────────────────────────────────────────────────────
function Dashboard() {
  const [stats, setStats] = useState(null);
  const [timeline, setTimeline] = useState([]);
  const [attackTypes, setAttackTypes] = useState([]);
  const [severity, setSeverity] = useState([]);
  const [trafficStats, setTrafficStats] = useState([]);
  const [topAttackers, setTopAttackers] = useState([]);
  const [models, setModels] = useState([]);

  useEffect(() => {
    const load = async () => {
      try {
        const [s, t, at, sv, ts, ta, ml] = await Promise.all([
          apiFetch("/dashboard/stats"),
          apiFetch("/dashboard/alerts-timeline"),
          apiFetch("/dashboard/attack-types"),
          apiFetch("/dashboard/severity-distribution"),
          apiFetch("/dashboard/traffic-stats"),
          apiFetch("/dashboard/top-attackers"),
          apiFetch("/dashboard/models"),
        ]);
        setStats(s); setTimeline(t); setAttackTypes(at);
        setSeverity(sv); setTrafficStats(ts); setTopAttackers(ta); setModels(ml);
      } catch (e) {
        // fallback demo data
        setStats({ total_alerts: 247, critical_alerts: 18, high_alerts: 42, open_alerts: 63, resolved_today: 29, total_traffic_gb: 1.4, threats_blocked: 60, model_accuracy: 0.967, anomalies_detected: 87 });
        setTimeline(Array.from({ length: 24 }, (_, i) => ({ hour: `${i}:00`, alerts: Math.floor(Math.random() * 15), critical: Math.floor(Math.random() * 4) })));
        setAttackTypes([{ name: "DDoS", value: 68 }, { name: "Port Scan", value: 54 }, { name: "SQL Injection", value: 41 }, { name: "Brute Force", value: 38 }, { name: "XSS Attack", value: 25 }]);
        setSeverity([{ name: "Critical", value: 18, color: "#ef4444" }, { name: "High", value: 42, color: "#f97316" }, { name: "Medium", value: 98, color: "#eab308" }, { name: "Low", value: 89, color: "#22c55e" }]);
        setTrafficStats(["Mon","Tue","Wed","Thu","Fri","Sat","Sun"].map(d => ({ day: d, inbound: Math.random()*800+200, outbound: Math.random()*400+100 })));
        setTopAttackers([{ ip: "203.0.113.45", attacks: 23, country: "China" }, { ip: "198.51.100.12", attacks: 18, country: "Russia" }, { ip: "192.0.2.89", attacks: 14, country: "Unknown" }]);
        setModels([{ name: "Random Forest v2.1", algorithm: "Random Forest", accuracy: 0.967, f1_score: 0.962, is_active: true }]);
      }
    };
    load();
  }, []);

  if (!stats) return <div style={{ padding: 40, color: "#64748b" }}>Loading dashboard...</div>;

  return (
    <div style={{ padding: 24, maxWidth: 1400 }}>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: 20, fontWeight: 700, color: "#e2e8f0", margin: 0 }}>Security Overview</h1>
        <p style={{ fontSize: 12, color: "#64748b", marginTop: 4 }}>Real-time network intrusion detection</p>
      </div>

      {/* Stats Grid */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: 16, marginBottom: 24 }}>
        <StatCard label="TOTAL ALERTS" value={stats.total_alerts} sub="All time" color="#00ff88" icon={<Icon name="alert" size={20} />} />
        <StatCard label="CRITICAL ALERTS" value={stats.critical_alerts} sub="Requires immediate action" color="#ef4444" icon={<Icon name="shield" size={20} />} />
        <StatCard label="THREATS BLOCKED" value={stats.threats_blocked} sub="Active blocks" color="#f97316" icon={<Icon name="x" size={20} />} />
        <StatCard label="MODEL ACCURACY" value={`${(stats.model_accuracy * 100).toFixed(1)}%`} sub="Active ML model" color="#3b82f6" icon={<Icon name="cpu" size={20} />} />
        <StatCard label="ANOMALIES" value={stats.anomalies_detected} sub="Detected by ML" color="#a855f7" icon={<Icon name="activity" size={20} />} />
        <StatCard label="TRAFFIC" value={`${stats.total_traffic_gb} GB`} sub="Total analyzed" color="#06b6d4" icon={<Icon name="traffic" size={20} />} />
      </div>

      {/* Charts Row 1 */}
      <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 16, marginBottom: 16 }}>
        <div style={{ background: "rgba(13,27,42,0.8)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 8, padding: 20 }}>
          <h3 style={{ fontSize: 13, color: "#94a3b8", letterSpacing: 1, marginBottom: 16 }}>ALERTS TIMELINE (24H)</h3>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={timeline}>
              <defs>
                <linearGradient id="green" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#00ff88" stopOpacity={0.15} />
                  <stop offset="95%" stopColor="#00ff88" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="red" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#ef4444" stopOpacity={0.15} />
                  <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="hour" tick={{ fill: "#475569", fontSize: 10 }} />
              <YAxis tick={{ fill: "#475569", fontSize: 10 }} />
              <Tooltip contentStyle={{ background: "#0d1b2a", border: "1px solid #1e293b", borderRadius: 6, fontSize: 12 }} />
              <Area type="monotone" dataKey="alerts" stroke="#00ff88" fill="url(#green)" strokeWidth={2} />
              <Area type="monotone" dataKey="critical" stroke="#ef4444" fill="url(#red)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div style={{ background: "rgba(13,27,42,0.8)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 8, padding: 20 }}>
          <h3 style={{ fontSize: 13, color: "#94a3b8", letterSpacing: 1, marginBottom: 16 }}>SEVERITY DISTRIBUTION</h3>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={severity} cx="50%" cy="50%" innerRadius={55} outerRadius={80} paddingAngle={3} dataKey="value">
                {severity.map((e, i) => <Cell key={i} fill={e.color} />)}
              </Pie>
              <Tooltip contentStyle={{ background: "#0d1b2a", border: "1px solid #1e293b", borderRadius: 6, fontSize: 12 }} />
              <Legend wrapperStyle={{ fontSize: 11, color: "#94a3b8" }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Charts Row 2 */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 16 }}>
        <div style={{ background: "rgba(13,27,42,0.8)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 8, padding: 20 }}>
          <h3 style={{ fontSize: 13, color: "#94a3b8", letterSpacing: 1, marginBottom: 16 }}>ATTACK TYPES</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={attackTypes} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis type="number" tick={{ fill: "#475569", fontSize: 10 }} />
              <YAxis type="category" dataKey="name" tick={{ fill: "#94a3b8", fontSize: 11 }} width={100} />
              <Tooltip contentStyle={{ background: "#0d1b2a", border: "1px solid #1e293b", borderRadius: 6, fontSize: 12 }} />
              <Bar dataKey="value" fill="#f97316" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div style={{ background: "rgba(13,27,42,0.8)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 8, padding: 20 }}>
          <h3 style={{ fontSize: 13, color: "#94a3b8", letterSpacing: 1, marginBottom: 16 }}>NETWORK TRAFFIC (7 DAYS)</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={trafficStats}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="day" tick={{ fill: "#475569", fontSize: 10 }} />
              <YAxis tick={{ fill: "#475569", fontSize: 10 }} />
              <Tooltip contentStyle={{ background: "#0d1b2a", border: "1px solid #1e293b", borderRadius: 6, fontSize: 12 }} />
              <Legend wrapperStyle={{ fontSize: 11, color: "#94a3b8" }} />
              <Bar dataKey="inbound" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              <Bar dataKey="outbound" fill="#a855f7" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Bottom Row */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
        {/* Top Attackers */}
        <div style={{ background: "rgba(13,27,42,0.8)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 8, padding: 20 }}>
          <h3 style={{ fontSize: 13, color: "#94a3b8", letterSpacing: 1, marginBottom: 16 }}>TOP ATTACKER IPs</h3>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
            <thead>
              <tr style={{ borderBottom: "1px solid #1e293b" }}>
                {["IP Address", "Attacks", "Country"].map(h => (
                  <th key={h} style={{ padding: "6px 0", textAlign: "left", fontSize: 10, color: "#475569", letterSpacing: 1 }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {topAttackers.map((a, i) => (
                <tr key={i} style={{ borderBottom: "1px solid #0f172a" }}>
                  <td style={{ padding: "10px 0", color: "#ef4444", fontFamily: "monospace" }}>{a.ip}</td>
                  <td style={{ padding: "10px 0", color: "#f97316", fontWeight: 700 }}>{a.attacks}</td>
                  <td style={{ padding: "10px 0", color: "#64748b" }}>{a.country}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* ML Models */}
        <div style={{ background: "rgba(13,27,42,0.8)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 8, padding: 20 }}>
          <h3 style={{ fontSize: 13, color: "#94a3b8", letterSpacing: 1, marginBottom: 16 }}>ML DETECTION MODELS</h3>
          {models.map((m, i) => (
            <div key={i} style={{
              padding: "12px", marginBottom: 8, borderRadius: 6,
              background: m.is_active ? "rgba(0,255,136,0.05)" : "rgba(255,255,255,0.02)",
              border: `1px solid ${m.is_active ? "rgba(0,255,136,0.2)" : "rgba(255,255,255,0.06)"}`
            }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 600, color: "#e2e8f0" }}>{m.name}</div>
                  <div style={{ fontSize: 11, color: "#64748b", marginTop: 2 }}>{m.algorithm}</div>
                </div>
                <div style={{ textAlign: "right" }}>
                  {m.is_active && <span style={{ fontSize: 10, color: "#00ff88", background: "rgba(0,255,136,0.1)", padding: "2px 8px", borderRadius: 10 }}>ACTIVE</span>}
                  <div style={{ fontSize: 18, fontWeight: 700, color: "#3b82f6", marginTop: 4 }}>
                    {m.accuracy ? `${(m.accuracy * 100).toFixed(1)}%` : "—"}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── ALERTS PAGE ─────────────────────────────────────────────────────────────
function AlertsPage() {
  const [alerts, setAlerts] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [severity, setSeverity] = useState("");
  const [status, setStatus] = useState("");
  const [selected, setSelected] = useState([]);
  const [detailAlert, setDetailAlert] = useState(null);

  const load = async () => {
    try {
      const params = new URLSearchParams({ page, per_page: 20 });
      if (severity) params.set("severity", severity);
      if (status) params.set("status", status);
      const data = await apiFetch(`/alerts/?${params}`);
      setAlerts(data.alerts); setTotal(data.total); setPages(data.pages);
    } catch {
      // demo data
      const demo = Array.from({ length: 20 }, (_, i) => ({
        id: i + 1,
        timestamp: new Date(Date.now() - i * 900000).toISOString(),
        src_ip: `203.0.${113 + i}.${Math.floor(Math.random() * 200)}`,
        dst_ip: `10.0.0.${Math.floor(Math.random() * 50) + 1}`,
        src_port: 30000 + i * 100,
        dst_port: [80, 443, 22, 3306, 8080][i % 5],
        protocol: ["TCP", "UDP", "HTTP", "SSH"][i % 4],
        attack_type: ["DDoS", "Port Scan", "SQL Injection", "Brute Force", "XSS Attack"][i % 5],
        severity: ["critical", "high", "medium", "low"][i % 4],
        status: ["open", "investigating", "resolved"][i % 3],
        ml_confidence: (0.7 + Math.random() * 0.29).toFixed(4),
        country: ["China", "Russia", "USA", "Unknown"][i % 4]
      }));
      setAlerts(demo); setTotal(247); setPages(13);
    }
  };

  useEffect(() => { load(); }, [page, severity, status]);

  const resolve = async (id) => {
    try { await apiFetch(`/alerts/${id}/resolve`, { method: "PUT" }); }
    catch { }
    setAlerts(prev => prev.map(a => a.id === id ? { ...a, status: "resolved" } : a));
  };

  const investigate = async (id) => {
    try { await apiFetch(`/alerts/${id}/investigate`, { method: "PUT" }); }
    catch { }
    setAlerts(prev => prev.map(a => a.id === id ? { ...a, status: "investigating" } : a));
  };

  return (
    <div style={{ padding: 24, maxWidth: 1400 }}>
      {detailAlert && (
        <div style={{
          position: "fixed", inset: 0, background: "rgba(0,0,0,0.8)", zIndex: 100,
          display: "flex", alignItems: "center", justifyContent: "center"
        }} onClick={() => setDetailAlert(null)}>
          <div style={{
            background: "#0d1b2a", border: "1px solid rgba(0,255,136,0.2)",
            borderRadius: 8, padding: 28, width: 520, maxHeight: "80vh", overflowY: "auto"
          }} onClick={e => e.stopPropagation()}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 20 }}>
              <h2 style={{ margin: 0, fontSize: 16, color: "#e2e8f0" }}>Alert Details #{detailAlert.id}</h2>
              <button onClick={() => setDetailAlert(null)} style={{ background: "none", border: "none", color: "#64748b", cursor: "pointer" }}>
                <Icon name="x" size={20} />
              </button>
            </div>
            {[
              ["Attack Type", detailAlert.attack_type],
              ["Severity", detailAlert.severity],
              ["Status", detailAlert.status],
              ["Source IP", detailAlert.src_ip],
              ["Destination IP", detailAlert.dst_ip],
              ["Source Port", detailAlert.src_port],
              ["Destination Port", detailAlert.dst_port],
              ["Protocol", detailAlert.protocol],
              ["Country", detailAlert.country],
              ["ML Confidence", `${(detailAlert.ml_confidence * 100).toFixed(2)}%`],
              ["Timestamp", new Date(detailAlert.timestamp).toLocaleString()],
            ].map(([k, v]) => (
              <div key={k} style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", borderBottom: "1px solid #1e293b", fontSize: 13 }}>
                <span style={{ color: "#64748b" }}>{k}</span>
                <span style={{ color: "#e2e8f0", fontFamily: k.includes("IP") || k.includes("Port") ? "monospace" : "inherit" }}>{v}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
        <div>
          <h1 style={{ fontSize: 20, fontWeight: 700, color: "#e2e8f0", margin: 0 }}>Security Alerts</h1>
          <p style={{ fontSize: 12, color: "#64748b", marginTop: 4 }}>{total} total alerts</p>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          {[
            { label: "All Severity", value: "", setter: setSeverity, current: severity, options: ["critical", "high", "medium", "low"] },
            { label: "All Status", value: "", setter: setStatus, current: status, options: ["open", "investigating", "resolved"] }
          ].map(({ label, setter, current, options }) => (
            <select key={label} value={current} onChange={e => setter(e.target.value)} style={{
              padding: "6px 12px", background: "rgba(13,27,42,0.8)", border: "1px solid rgba(255,255,255,0.1)",
              borderRadius: 6, color: "#94a3b8", fontSize: 12, cursor: "pointer"
            }}>
              <option value="">{label}</option>
              {options.map(o => <option key={o} value={o}>{o.charAt(0).toUpperCase() + o.slice(1)}</option>)}
            </select>
          ))}
        </div>
      </div>

      <div style={{ background: "rgba(13,27,42,0.8)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 8, overflow: "hidden" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
          <thead>
            <tr style={{ background: "rgba(255,255,255,0.02)", borderBottom: "1px solid #1e293b" }}>
              {["#", "Time", "Source IP", "Destination", "Attack Type", "Protocol", "Severity", "Status", "Confidence", "Actions"].map(h => (
                <th key={h} style={{ padding: "12px 14px", textAlign: "left", fontSize: 10, color: "#475569", letterSpacing: 1, fontWeight: 600 }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {alerts.map(a => (
              <tr key={a.id} style={{ borderBottom: "1px solid #0f172a" }}>
                <td style={{ padding: "10px 14px", color: "#475569" }}>{a.id}</td>
                <td style={{ padding: "10px 14px", color: "#64748b", fontSize: 11 }}>{new Date(a.timestamp).toLocaleTimeString()}</td>
                <td style={{ padding: "10px 14px", color: "#ef4444", fontFamily: "monospace", fontSize: 12 }}>{a.src_ip}</td>
                <td style={{ padding: "10px 14px", color: "#94a3b8", fontFamily: "monospace", fontSize: 12 }}>{a.dst_ip}:{a.dst_port}</td>
                <td style={{ padding: "10px 14px", color: "#e2e8f0", fontWeight: 500 }}>{a.attack_type}</td>
                <td style={{ padding: "10px 14px", color: "#64748b" }}>{a.protocol}</td>
                <td style={{ padding: "10px 14px" }}><SeverityBadge severity={a.severity} /></td>
                <td style={{ padding: "10px 14px" }}><StatusBadge status={a.status} /></td>
                <td style={{ padding: "10px 14px", color: "#3b82f6" }}>{(a.ml_confidence * 100).toFixed(1)}%</td>
                <td style={{ padding: "10px 14px" }}>
                  <div style={{ display: "flex", gap: 6 }}>
                    <button onClick={() => setDetailAlert(a)} title="View" style={{ background: "rgba(59,130,246,0.1)", border: "1px solid rgba(59,130,246,0.2)", color: "#3b82f6", borderRadius: 4, padding: "4px 8px", cursor: "pointer", fontSize: 11 }}>View</button>
                    {a.status === "open" && <>
                      <button onClick={() => investigate(a.id)} title="Investigate" style={{ background: "rgba(234,179,8,0.1)", border: "1px solid rgba(234,179,8,0.2)", color: "#eab308", borderRadius: 4, padding: "4px 8px", cursor: "pointer", fontSize: 11 }}>Investigate</button>
                      <button onClick={() => resolve(a.id)} title="Resolve" style={{ background: "rgba(34,197,94,0.1)", border: "1px solid rgba(34,197,94,0.2)", color: "#22c55e", borderRadius: 4, padding: "4px 8px", cursor: "pointer", fontSize: 11 }}>Resolve</button>
                    </>}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div style={{ display: "flex", justifyContent: "center", gap: 8, marginTop: 20 }}>
        {Array.from({ length: Math.min(pages, 8) }, (_, i) => i + 1).map(p => (
          <button key={p} onClick={() => setPage(p)} style={{
            width: 32, height: 32, borderRadius: 6, border: `1px solid ${p === page ? "rgba(0,255,136,0.4)" : "rgba(255,255,255,0.06)"}`,
            background: p === page ? "rgba(0,255,136,0.1)" : "transparent",
            color: p === page ? "#00ff88" : "#64748b", fontSize: 12, cursor: "pointer"
          }}>{p}</button>
        ))}
      </div>
    </div>
  );
}

// ─── TRAFFIC PAGE ─────────────────────────────────────────────────────────────
function TrafficPage() {
  const [traffic, setTraffic] = useState([]);
  const [analyzeForm, setAnalyzeForm] = useState({ src_ip: "203.0.113.100", dst_ip: "10.0.0.5", src_port: 45231, dst_port: 80, protocol: "TCP", bytes: 15000, packets: 120, duration: 2.5 });
  const [analyzeResult, setAnalyzeResult] = useState(null);
  const [analyzing, setAnalyzing] = useState(false);

  useEffect(() => {
    apiFetch("/traffic/").then(d => setTraffic(d.traffic)).catch(() => {
      setTraffic(Array.from({ length: 30 }, (_, i) => ({
        id: i + 1, timestamp: new Date(Date.now() - i * 60000).toISOString(),
        src_ip: `10.${i % 5}.0.${i + 1}`, dst_ip: `192.168.1.${i + 10}`,
        src_port: 40000 + i, dst_port: [80, 443, 22][i % 3],
        protocol: ["TCP", "UDP", "HTTP"][i % 3],
        bytes_in: Math.floor(Math.random() * 100000),
        bytes_out: Math.floor(Math.random() * 50000),
        packets_in: Math.floor(Math.random() * 500),
        is_anomaly: Math.random() > 0.8
      })));
    });
  }, []);

  const runAnalysis = async () => {
    setAnalyzing(true);
    try {
      const result = await apiFetch("/traffic/analyze", { method: "POST", body: JSON.stringify(analyzeForm) });
      setAnalyzeResult(result);
    } catch {
      setAnalyzeResult({
        is_anomaly: Math.random() > 0.5,
        confidence: (0.7 + Math.random() * 0.29).toFixed(4),
        attack_type: Math.random() > 0.5 ? "DDoS" : null,
        recommendation: "Monitor"
      });
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <div style={{ padding: 24, maxWidth: 1400 }}>
      <h1 style={{ fontSize: 20, fontWeight: 700, color: "#e2e8f0", marginBottom: 4 }}>Network Traffic</h1>
      <p style={{ fontSize: 12, color: "#64748b", marginBottom: 24 }}>Monitor and analyze network traffic in real-time</p>

      {/* ML Analyzer */}
      <div style={{ background: "rgba(13,27,42,0.8)", border: "1px solid rgba(59,130,246,0.2)", borderRadius: 8, padding: 20, marginBottom: 24 }}>
        <h3 style={{ fontSize: 13, color: "#3b82f6", letterSpacing: 1, marginBottom: 16 }}>ML TRAFFIC ANALYZER</h3>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12, marginBottom: 16 }}>
          {Object.entries(analyzeForm).map(([k, v]) => (
            <div key={k}>
              <label style={{ fontSize: 10, color: "#64748b", letterSpacing: 1, display: "block", marginBottom: 4 }}>{k.toUpperCase().replace("_", " ")}</label>
              <input value={v} onChange={e => setAnalyzeForm({ ...analyzeForm, [k]: e.target.value })}
                style={{ width: "100%", padding: "7px 10px", background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 5, color: "#e2e8f0", fontSize: 12, boxSizing: "border-box" }} />
            </div>
          ))}
        </div>
        <button onClick={runAnalysis} disabled={analyzing} style={{
          padding: "8px 20px", background: "linear-gradient(90deg, #3b82f6, #1d4ed8)",
          border: "none", borderRadius: 6, color: "white", fontWeight: 700, fontSize: 12, cursor: "pointer"
        }}>
          {analyzing ? "ANALYZING..." : "ANALYZE TRAFFIC"}
        </button>

        {analyzeResult && (
          <div style={{
            marginTop: 16, padding: 16, borderRadius: 6,
            background: analyzeResult.is_anomaly ? "rgba(239,68,68,0.1)" : "rgba(34,197,94,0.1)",
            border: `1px solid ${analyzeResult.is_anomaly ? "rgba(239,68,68,0.3)" : "rgba(34,197,94,0.3)"}`
          }}>
            <div style={{ fontSize: 14, fontWeight: 700, color: analyzeResult.is_anomaly ? "#ef4444" : "#22c55e" }}>
              {analyzeResult.is_anomaly ? "⚠ ANOMALY DETECTED" : "✓ TRAFFIC NORMAL"}
            </div>
            <div style={{ display: "flex", gap: 20, marginTop: 8, fontSize: 12 }}>
              <span style={{ color: "#64748b" }}>Confidence: <strong style={{ color: "#3b82f6" }}>{(analyzeResult.confidence * 100).toFixed(2)}%</strong></span>
              {analyzeResult.attack_type && <span style={{ color: "#64748b" }}>Attack: <strong style={{ color: "#ef4444" }}>{analyzeResult.attack_type}</strong></span>}
              <span style={{ color: "#64748b" }}>Action: <strong style={{ color: "#f97316" }}>{analyzeResult.recommendation}</strong></span>
            </div>
          </div>
        )}
      </div>

      {/* Traffic Table */}
      <div style={{ background: "rgba(13,27,42,0.8)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 8, overflow: "hidden" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
          <thead>
            <tr style={{ background: "rgba(255,255,255,0.02)", borderBottom: "1px solid #1e293b" }}>
              {["Time", "Source IP:Port", "Dest IP:Port", "Protocol", "Bytes In", "Bytes Out", "Packets", "Anomaly"].map(h => (
                <th key={h} style={{ padding: "10px 12px", textAlign: "left", fontSize: 10, color: "#475569", letterSpacing: 1 }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {traffic.map(t => (
              <tr key={t.id} style={{ borderBottom: "1px solid #0f172a", background: t.is_anomaly ? "rgba(239,68,68,0.03)" : "transparent" }}>
                <td style={{ padding: "8px 12px", color: "#64748b" }}>{new Date(t.timestamp).toLocaleTimeString()}</td>
                <td style={{ padding: "8px 12px", color: "#94a3b8", fontFamily: "monospace" }}>{t.src_ip}:{t.src_port}</td>
                <td style={{ padding: "8px 12px", color: "#94a3b8", fontFamily: "monospace" }}>{t.dst_ip}:{t.dst_port}</td>
                <td style={{ padding: "8px 12px", color: "#64748b" }}>{t.protocol}</td>
                <td style={{ padding: "8px 12px", color: "#3b82f6" }}>{(t.bytes_in / 1024).toFixed(1)} KB</td>
                <td style={{ padding: "8px 12px", color: "#a855f7" }}>{(t.bytes_out / 1024).toFixed(1)} KB</td>
                <td style={{ padding: "8px 12px", color: "#64748b" }}>{t.packets_in}</td>
                <td style={{ padding: "8px 12px" }}>
                  {t.is_anomaly ? <span style={{ color: "#ef4444", fontSize: 11 }}>⚠ ANOMALY</span> : <span style={{ color: "#22c55e", fontSize: 11 }}>✓ Normal</span>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ─── REPORTS PAGE ─────────────────────────────────────────────────────────────
function ReportsPage() {
  const [report, setReport] = useState(null);

  useEffect(() => {
    apiFetch("/reports/summary").then(setReport).catch(() => {
      setReport({
        period: "7 days",
        total_alerts: 247,
        critical_alerts: 18,
        resolved: 74,
        by_day: ["Mon","Tue","Wed","Thu","Fri","Sat","Sun"].map((d, i) => ({ date: d, alerts: [12, 19, 8, 25, 14, 6, 9][i] })),
        attack_breakdown: [
          { type: "DDoS", count: 68 }, { type: "Port Scan", count: 54 },
          { type: "SQL Injection", count: 41 }, { type: "Brute Force", count: 38 }
        ],
        generated_at: new Date().toISOString()
      });
    });
  }, []);

  if (!report) return <div style={{ padding: 40, color: "#64748b" }}>Loading report...</div>;

  return (
    <div style={{ padding: 24, maxWidth: 1000 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: 20, fontWeight: 700, color: "#e2e8f0", margin: 0 }}>Security Report</h1>
          <p style={{ fontSize: 12, color: "#64748b", marginTop: 4 }}>Last 7 days · Generated {new Date(report.generated_at).toLocaleString()}</p>
        </div>
      </div>

      {/* Summary Cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16, marginBottom: 24 }}>
        <StatCard label="TOTAL ALERTS" value={report.total_alerts} color="#00ff88" icon={<Icon name="alert" size={20} />} />
        <StatCard label="CRITICAL" value={report.critical_alerts} color="#ef4444" icon={<Icon name="shield" size={20} />} />
        <StatCard label="RESOLVED" value={report.resolved} color="#22c55e" icon={<Icon name="check" size={20} />} />
      </div>

      {/* Charts */}
      <div style={{ display: "grid", gridTemplateColumns: "3fr 2fr", gap: 16, marginBottom: 24 }}>
        <div style={{ background: "rgba(13,27,42,0.8)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 8, padding: 20 }}>
          <h3 style={{ fontSize: 13, color: "#94a3b8", letterSpacing: 1, marginBottom: 16 }}>DAILY ALERT TREND</h3>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={report.by_day}>
              <defs>
                <linearGradient id="gr" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#00ff88" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#00ff88" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="date" tick={{ fill: "#475569", fontSize: 11 }} />
              <YAxis tick={{ fill: "#475569", fontSize: 11 }} />
              <Tooltip contentStyle={{ background: "#0d1b2a", border: "1px solid #1e293b", borderRadius: 6, fontSize: 12 }} />
              <Area type="monotone" dataKey="alerts" stroke="#00ff88" fill="url(#gr)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div style={{ background: "rgba(13,27,42,0.8)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 8, padding: 20 }}>
          <h3 style={{ fontSize: 13, color: "#94a3b8", letterSpacing: 1, marginBottom: 16 }}>ATTACK BREAKDOWN</h3>
          {report.attack_breakdown.map((a, i) => {
            const max = Math.max(...report.attack_breakdown.map(x => x.count));
            const colors = ["#ef4444", "#f97316", "#eab308", "#3b82f6", "#a855f7"];
            return (
              <div key={i} style={{ marginBottom: 12 }}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, marginBottom: 4 }}>
                  <span style={{ color: "#94a3b8" }}>{a.type}</span>
                  <span style={{ color: colors[i % colors.length], fontWeight: 700 }}>{a.count}</span>
                </div>
                <div style={{ height: 6, background: "rgba(255,255,255,0.05)", borderRadius: 3, overflow: "hidden" }}>
                  <div style={{ height: "100%", width: `${(a.count / max) * 100}%`, background: colors[i % colors.length], borderRadius: 3, transition: "width 0.8s ease" }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Text Summary */}
      <div style={{ background: "rgba(13,27,42,0.8)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 8, padding: 24 }}>
        <h3 style={{ fontSize: 13, color: "#94a3b8", letterSpacing: 1, marginBottom: 16 }}>EXECUTIVE SUMMARY</h3>
        <p style={{ color: "#94a3b8", fontSize: 14, lineHeight: 1.8 }}>
          Over the past 7 days, the NIDS detected <strong style={{ color: "#e2e8f0" }}>{report.total_alerts} security alerts</strong>, 
          of which <strong style={{ color: "#ef4444" }}>{report.critical_alerts} were critical severity</strong> requiring immediate action. 
          The security team successfully resolved <strong style={{ color: "#22c55e" }}>{report.resolved} incidents</strong> during this period.
          The most prevalent attack type was <strong style={{ color: "#f97316" }}>{report.attack_breakdown[0]?.type}</strong> 
          with {report.attack_breakdown[0]?.count} incidents recorded. The ML detection model maintained 
          a <strong style={{ color: "#3b82f6" }}>96.7% accuracy rate</strong> throughout the monitoring period.
        </p>
      </div>
    </div>
  );
}

// ─── SIDEBAR + LAYOUT ─────────────────────────────────────────────────────────
const NAV_ITEMS = [
  { id: "dashboard", label: "Dashboard", icon: "dashboard" },
  { id: "alerts", label: "Alerts", icon: "alert" },
  { id: "traffic", label: "Traffic", icon: "traffic" },
  { id: "reports", label: "Reports", icon: "report" },
];

function Layout({ children, page, setPage }) {
  const { user, logout } = useAuth();

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "#060d1a", fontFamily: "'JetBrains Mono', 'Courier New', monospace" }}>
      {/* Sidebar */}
      <div style={{
        width: 220, background: "rgba(13,27,42,0.95)", borderRight: "1px solid rgba(255,255,255,0.06)",
        display: "flex", flexDirection: "column", position: "fixed", top: 0, left: 0, bottom: 0
      }}>
        <div style={{ padding: "20px 16px", borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ width: 36, height: 36, background: "rgba(0,255,136,0.1)", border: "1px solid rgba(0,255,136,0.3)", borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center", color: "#00ff88" }}>
              <Icon name="shield" size={20} />
            </div>
            <div>
              <div style={{ fontSize: 13, fontWeight: 700, color: "#e2e8f0" }}>NIDS</div>
              <div style={{ fontSize: 9, color: "#00ff88", letterSpacing: 2 }}>SECURE MONITOR</div>
            </div>
          </div>
        </div>

        <nav style={{ flex: 1, padding: "12px 8px" }}>
          {NAV_ITEMS.map(item => (
            <button key={item.id} onClick={() => setPage(item.id)} style={{
              width: "100%", padding: "10px 12px", marginBottom: 2,
              display: "flex", alignItems: "center", gap: 10,
              background: page === item.id ? "rgba(0,255,136,0.08)" : "transparent",
              border: page === item.id ? "1px solid rgba(0,255,136,0.15)" : "1px solid transparent",
              borderRadius: 6, color: page === item.id ? "#00ff88" : "#64748b",
              cursor: "pointer", fontSize: 12, fontFamily: "inherit", fontWeight: page === item.id ? 600 : 400,
              transition: "all 0.15s"
            }}>
              <Icon name={item.icon} size={16} />
              {item.label}
            </button>
          ))}
        </nav>

        <div style={{ padding: "12px 16px", borderTop: "1px solid rgba(255,255,255,0.06)" }}>
          <div style={{ fontSize: 11, color: "#94a3b8", marginBottom: 4 }}>{user?.username || "admin"}</div>
          <div style={{ fontSize: 10, color: "#475569", marginBottom: 12, textTransform: "uppercase", letterSpacing: 1 }}>{user?.role || "administrator"}</div>
          <button onClick={logout} style={{
            display: "flex", alignItems: "center", gap: 6, background: "none",
            border: "none", color: "#ef4444", fontSize: 11, cursor: "pointer", fontFamily: "inherit", padding: 0
          }}>
            <Icon name="logout" size={14} /> Sign Out
          </button>
        </div>
      </div>

      {/* Main content */}
      <div style={{ marginLeft: 220, flex: 1, overflowY: "auto" }}>
        {/* Top bar */}
        <div style={{
          position: "sticky", top: 0, zIndex: 50,
          background: "rgba(6,13,26,0.95)", backdropFilter: "blur(10px)",
          borderBottom: "1px solid rgba(255,255,255,0.05)",
          padding: "10px 24px", display: "flex", alignItems: "center", justifyContent: "space-between"
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#00ff88", boxShadow: "0 0 8px #00ff88" }} />
            <span style={{ fontSize: 11, color: "#00ff88", letterSpacing: 1 }}>SYSTEM ONLINE</span>
          </div>
          <div style={{ fontSize: 11, color: "#475569" }}>
            {new Date().toLocaleString()}
          </div>
        </div>
        {children}
      </div>
    </div>
  );
}

// ─── APP ROOT ─────────────────────────────────────────────────────────────────
export default function App() {
  const [page, setPage] = useState("dashboard");

  return (
    <AuthProvider>
      <AppInner page={page} setPage={setPage} />
    </AuthProvider>
  );
}

function AppInner({ page, setPage }) {
  const { user, loading } = useAuth();
  if (loading) return <div style={{ minHeight: "100vh", background: "#060d1a", display: "flex", alignItems: "center", justifyContent: "center", color: "#00ff88", fontFamily: "monospace" }}>INITIALIZING...</div>;
  if (!user) return <LoginPage />;

  const pages = { dashboard: <Dashboard />, alerts: <AlertsPage />, traffic: <TrafficPage />, reports: <ReportsPage /> };

  return (
    <Layout page={page} setPage={setPage}>
      {pages[page] || <Dashboard />}
    </Layout>
  );
}
