import { useState } from "react";

// ── Data ────────────────────────────────────────────────────────────────────
const USERS = [
  { id: 1, name: "Priya Sharma",   age: 27, location: "Mumbai",    profession: "Software Engineer", religion: "Hindu",  status: "active",  premium: true,  verified: true,  joined: "2024-01-12", matches: 8,  initials: "PS", color: "#E8A598" },
  { id: 2, name: "Ananya Reddy",   age: 25, location: "Hyderabad", profession: "Doctor",            religion: "Hindu",  status: "active",  premium: false, verified: true,  joined: "2024-02-03", matches: 5,  initials: "AR", color: "#A8C5DA" },
  { id: 3, name: "Meera Patel",    age: 28, location: "Ahmedabad", profession: "CA",                religion: "Jain",   status: "pending", premium: true,  verified: false, joined: "2024-03-18", matches: 3,  initials: "MP", color: "#B5D5C5" },
  { id: 4, name: "Kavya Nair",     age: 26, location: "Kochi",     profession: "Architect",         religion: "Hindu",  status: "active",  premium: false, verified: true,  joined: "2024-03-22", matches: 11, initials: "KN", color: "#D4B5E8" },
  { id: 5, name: "Sunita Joshi",   age: 29, location: "Pune",      profession: "MBA",               religion: "Hindu",  status: "blocked", premium: false, verified: false, joined: "2024-04-01", matches: 0,  initials: "SJ", color: "#F0C9A0" },
  { id: 6, name: "Ritu Agarwal",   age: 24, location: "Delhi",     profession: "Teacher",           religion: "Hindu",  status: "active",  premium: true,  verified: true,  joined: "2024-04-10", matches: 7,  initials: "RA", color: "#F5B8C4" },
  { id: 7, name: "Deepika Singh",  age: 30, location: "Bangalore", profession: "Data Scientist",    religion: "Sikh",   status: "pending", premium: false, verified: false, joined: "2024-04-15", matches: 2,  initials: "DS", color: "#AAD4E8" },
  { id: 8, name: "Pooja Mehta",    age: 27, location: "Surat",     profession: "Pharmacist",        religion: "Jain",   status: "active",  premium: true,  verified: true,  joined: "2024-04-20", matches: 9,  initials: "PM", color: "#C8E6C9" },
];

const REPORTS = [
  { id: 1, reporter: "Kavya Nair",    against: "Sunita Joshi",  reason: "Fake profile",        date: "2024-04-02", status: "resolved" },
  { id: 2, reporter: "Ananya Reddy",  against: "Deepika Singh", reason: "Inappropriate message", date: "2024-04-16", status: "pending"  },
  { id: 3, reporter: "Priya Sharma",  against: "Unknown",       reason: "Spam contact",        date: "2024-04-18", status: "pending"  },
];

const ACTIVITIES = [
  { icon: "👤", text: "Deepika Singh registered", time: "2 min ago",   color: "#A8C5DA" },
  { icon: "✓",  text: "Priya Sharma verified",    time: "15 min ago",  color: "#22C55E" },
  { icon: "🚩", text: "New report: fake profile", time: "1 hr ago",    color: "#EF4444" },
  { icon: "⭐", text: "Pooja Mehta upgraded",     time: "3 hrs ago",   color: "#F59E0B" },
  { icon: "💑", text: "New match: Ritu & Arjun",  time: "5 hrs ago",   color: "#E8A598" },
  { icon: "🚫", text: "Sunita Joshi blocked",     time: "Yesterday",   color: "#6B7280" },
];

const NAV = [
  { id: "dashboard", icon: "⊞", label: "Dashboard"   },
  { id: "users",     icon: "👥", label: "Users"        },
  { id: "reports",   icon: "🚩", label: "Reports"      },
  { id: "premium",   icon: "⭐", label: "Premium"      },
  { id: "settings",  icon: "⚙",  label: "Settings"     },
];

// ── Helpers ──────────────────────────────────────────────────────────────────
function Avatar({ u, size = 36 }) {
  return (
    <div style={{
      width: size, height: size, borderRadius: "50%", flexShrink: 0,
      background: `linear-gradient(135deg, ${u.color}, ${u.color}99)`,
      display: "flex", alignItems: "center", justifyContent: "center",
      fontSize: size * 0.33, fontWeight: 700, color: "#fff",
      fontFamily: "'Georgia', serif",
    }}>{u.initials}</div>
  );
}

function StatusPill({ status }) {
  const map = { active: ["#D1FAE5","#065F46"], pending: ["#FEF3C7","#92400E"], blocked: ["#FEE2E2","#991B1B"] };
  const [bg, fg] = map[status] || ["#F3F4F6","#374151"];
  return <span style={{ background: bg, color: fg, fontSize: 11, fontWeight: 700, borderRadius: 20, padding: "2px 10px", textTransform: "capitalize" }}>{status}</span>;
}

function StatCard({ icon, label, value, delta, color }) {
  return (
    <div style={{ background: "#fff", borderRadius: 16, padding: "18px 20px", flex: 1, minWidth: 140, boxShadow: "0 2px 12px rgba(0,0,0,0.06)", border: "1px solid #F0EAE0" }}>
      <div style={{ fontSize: 24, marginBottom: 8 }}>{icon}</div>
      <div style={{ fontSize: 26, fontWeight: 800, color: color || "#1A0F0A", letterSpacing: -0.5 }}>{value}</div>
      <div style={{ fontSize: 12, color: "#8A7067", marginBottom: 4 }}>{label}</div>
      {delta && <div style={{ fontSize: 11, color: "#22C55E", fontWeight: 600 }}>{delta}</div>}
    </div>
  );
}

// ── Screens ──────────────────────────────────────────────────────────────────
function Dashboard() {
  return (
    <div>
      <div style={S.pageTitle}>Overview</div>
      <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginBottom: 24 }}>
        <StatCard icon="👥" label="Total Users"    value="1,284"  delta="↑ 12% this month" color="#B5451B" />
        <StatCard icon="💑" label="Matches Made"   value="342"    delta="↑ 8% this month"  color="#8B5CF6" />
        <StatCard icon="⭐" label="Premium Members" value="189"   delta="↑ 5% this month"  color="#F59E0B" />
        <StatCard icon="🚩" label="Open Reports"   value="3"      delta="2 pending review"  color="#EF4444" />
      </div>

      {/* Chart placeholder */}
      <div style={{ background: "#fff", borderRadius: 16, padding: 20, marginBottom: 20, boxShadow: "0 2px 12px rgba(0,0,0,0.06)", border: "1px solid #F0EAE0" }}>
        <div style={{ fontSize: 14, fontWeight: 700, color: "#1A0F0A", marginBottom: 16 }}>New Registrations (Last 7 days)</div>
        <div style={{ display: "flex", alignItems: "flex-end", gap: 8, height: 80 }}>
          {[42, 58, 35, 70, 55, 90, 63].map((h, i) => (
            <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
              <div style={{ width: "100%", height: h, background: i === 5 ? "#B5451B" : "#F5DDD4", borderRadius: "6px 6px 0 0", transition: "height 0.3s" }} />
              <div style={{ fontSize: 10, color: "#BBA99A" }}>{["M","T","W","T","F","S","S"][i]}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Recent Activity */}
      <div style={{ background: "#fff", borderRadius: 16, padding: 20, boxShadow: "0 2px 12px rgba(0,0,0,0.06)", border: "1px solid #F0EAE0" }}>
        <div style={{ fontSize: 14, fontWeight: 700, color: "#1A0F0A", marginBottom: 14 }}>Recent Activity</div>
        {ACTIVITIES.map((a, i) => (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 12, padding: "8px 0", borderBottom: i < ACTIVITIES.length - 1 ? "1px solid #F9F3EE" : "none" }}>
            <div style={{ width: 32, height: 32, borderRadius: "50%", background: `${a.color}22`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, flexShrink: 0 }}>{a.icon}</div>
            <div style={{ flex: 1, fontSize: 13, color: "#3D2B22" }}>{a.text}</div>
            <div style={{ fontSize: 11, color: "#BBA99A", whiteSpace: "nowrap" }}>{a.time}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

function Users() {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [users, setUsers] = useState(USERS);
  const [selected, setSelected] = useState(null);

  const filtered = users.filter(u => {
    const matchSearch = u.name.toLowerCase().includes(search.toLowerCase()) || u.profession.toLowerCase().includes(search.toLowerCase());
    const matchFilter = filter === "all" || u.status === filter;
    return matchSearch && matchFilter;
  });

  const toggleStatus = (id, newStatus) => {
    setUsers(prev => prev.map(u => u.id === id ? { ...u, status: newStatus } : u));
    setSelected(null);
  };

  const toggleVerify = (id) => {
    setUsers(prev => prev.map(u => u.id === id ? { ...u, verified: !u.verified } : u));
  };

  if (selected) {
    const u = users.find(x => x.id === selected);
    return (
      <div>
        <button style={S.backBtn} onClick={() => setSelected(null)}>← Back to Users</button>
        <div style={{ background: "#fff", borderRadius: 16, padding: 24, boxShadow: "0 2px 12px rgba(0,0,0,0.06)", border: "1px solid #F0EAE0" }}>
          <div style={{ display: "flex", gap: 16, alignItems: "center", marginBottom: 20 }}>
            <Avatar u={u} size={64} />
            <div>
              <div style={{ fontSize: 20, fontWeight: 800, color: "#1A0F0A" }}>{u.name}</div>
              <div style={{ fontSize: 13, color: "#8A7067" }}>{u.profession} · {u.location}</div>
              <div style={{ marginTop: 6, display: "flex", gap: 6 }}>
                <StatusPill status={u.status} />
                {u.verified && <span style={{ background: "#D1FAE5", color: "#065F46", fontSize: 11, fontWeight: 700, borderRadius: 20, padding: "2px 10px" }}>✓ Verified</span>}
                {u.premium && <span style={{ background: "#FEF3C7", color: "#92400E", fontSize: 11, fontWeight: 700, borderRadius: 20, padding: "2px 10px" }}>⭐ Premium</span>}
              </div>
            </div>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 20 }}>
            {[["Age", u.age + " years"], ["Religion", u.religion], ["Joined", u.joined], ["Matches", u.matches]].map(([k, v]) => (
              <div key={k} style={{ background: "#FFF5F0", borderRadius: 12, padding: "10px 14px" }}>
                <div style={{ fontSize: 11, color: "#BBA99A" }}>{k}</div>
                <div style={{ fontSize: 14, fontWeight: 600, color: "#1A0F0A" }}>{v}</div>
              </div>
            ))}
          </div>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            {u.status !== "active"  && <button style={{ ...S.actionBtn, background: "#D1FAE5", color: "#065F46" }} onClick={() => toggleStatus(u.id, "active")}>✓ Activate</button>}
            {u.status !== "blocked" && <button style={{ ...S.actionBtn, background: "#FEE2E2", color: "#991B1B" }} onClick={() => toggleStatus(u.id, "blocked")}>🚫 Block</button>}
            <button style={{ ...S.actionBtn, background: u.verified ? "#FEF3C7" : "#D1FAE5", color: u.verified ? "#92400E" : "#065F46" }} onClick={() => toggleVerify(u.id)}>
              {u.verified ? "✗ Unverify" : "✓ Verify"}
            </button>
            <button style={{ ...S.actionBtn, background: "#FEE2E2", color: "#991B1B" }}>🗑 Delete</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div style={S.pageTitle}>Manage Users</div>
      <div style={{ display: "flex", gap: 10, marginBottom: 14, flexWrap: "wrap" }}>
        <input style={S.searchInput} placeholder="Search users..." value={search} onChange={e => setSearch(e.target.value)} />
        <div style={{ display: "flex", gap: 6 }}>
          {["all","active","pending","blocked"].map(f => (
            <button key={f} style={{ ...S.filterChip, ...(filter === f ? S.filterChipActive : {}) }} onClick={() => setFilter(f)}>
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>
      </div>
      <div style={{ fontSize: 12, color: "#8A7067", marginBottom: 10 }}>{filtered.length} users</div>
      {filtered.map(u => (
        <div key={u.id} style={S.userRow} onClick={() => setSelected(u.id)}>
          <Avatar u={u} size={40} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 14, fontWeight: 700, color: "#1A0F0A", display: "flex", alignItems: "center", gap: 6 }}>
              {u.name}
              {u.verified && <span style={{ fontSize: 10, color: "#22C55E" }}>✓</span>}
              {u.premium && <span style={{ fontSize: 10, color: "#F59E0B" }}>⭐</span>}
            </div>
            <div style={{ fontSize: 12, color: "#8A7067" }}>{u.profession} · {u.location}</div>
          </div>
          <StatusPill status={u.status} />
          <span style={{ color: "#BBA99A", fontSize: 16 }}>›</span>
        </div>
      ))}
    </div>
  );
}

function Reports() {
  const [reports, setReports] = useState(REPORTS);
  const resolve = (id) => setReports(prev => prev.map(r => r.id === id ? { ...r, status: "resolved" } : r));
  const dismiss = (id) => setReports(prev => prev.filter(r => r.id !== id));

  return (
    <div>
      <div style={S.pageTitle}>Reports & Flags</div>
      <div style={{ display: "flex", gap: 10, marginBottom: 20 }}>
        <div style={{ ...S.miniStat, background: "#FEE2E2" }}><span style={{ color: "#991B1B", fontWeight: 800 }}>{reports.filter(r=>r.status==="pending").length}</span><span style={{ fontSize: 11, color: "#991B1B" }}>Pending</span></div>
        <div style={{ ...S.miniStat, background: "#D1FAE5" }}><span style={{ color: "#065F46", fontWeight: 800 }}>{reports.filter(r=>r.status==="resolved").length}</span><span style={{ fontSize: 11, color: "#065F46" }}>Resolved</span></div>
      </div>
      {reports.map(r => (
        <div key={r.id} style={{ background: "#fff", borderRadius: 14, padding: 16, marginBottom: 12, border: `1px solid ${r.status === "pending" ? "#FECACA" : "#D1FAE5"}`, boxShadow: "0 2px 8px rgba(0,0,0,0.05)" }}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
            <span style={{ fontSize: 13, fontWeight: 700, color: "#1A0F0A" }}>🚩 {r.reason}</span>
            <StatusPill status={r.status} />
          </div>
          <div style={{ fontSize: 12, color: "#5A4A40", marginBottom: 4 }}><b>Reporter:</b> {r.reporter}</div>
          <div style={{ fontSize: 12, color: "#5A4A40", marginBottom: 4 }}><b>Against:</b> {r.against}</div>
          <div style={{ fontSize: 12, color: "#BBA99A", marginBottom: 12 }}>{r.date}</div>
          {r.status === "pending" && (
            <div style={{ display: "flex", gap: 8 }}>
              <button style={{ ...S.actionBtn, background: "#D1FAE5", color: "#065F46" }} onClick={() => resolve(r.id)}>✓ Resolve</button>
              <button style={{ ...S.actionBtn, background: "#F3F4F6", color: "#374151" }} onClick={() => dismiss(r.id)}>✗ Dismiss</button>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

function Premium() {
  const premiumUsers = USERS.filter(u => u.premium);
  const plans = [
    { name: "Basic", price: "Free", features: ["5 matches/day", "Basic filters", "Profile visible"], color: "#F3F4F6", fc: "#374151" },
    { name: "Gold", price: "₹499/mo", features: ["Unlimited matches", "Advanced filters", "Priority listing", "See who liked you"], color: "#FEF3C7", fc: "#92400E" },
    { name: "Platinum", price: "₹999/mo", features: ["All Gold features", "Horoscope match", "Dedicated support", "Profile boost"], color: "#F5F3FF", fc: "#5B21B6" },
  ];
  return (
    <div>
      <div style={S.pageTitle}>Premium Plans</div>
      <div style={{ display: "flex", gap: 10, marginBottom: 24, flexWrap: "wrap" }}>
        {plans.map(p => (
          <div key={p.name} style={{ background: p.color, borderRadius: 16, padding: 16, flex: 1, minWidth: 150, border: `1px solid ${p.fc}22` }}>
            <div style={{ fontSize: 15, fontWeight: 800, color: p.fc, marginBottom: 4 }}>{p.name}</div>
            <div style={{ fontSize: 20, fontWeight: 800, color: p.fc, marginBottom: 10 }}>{p.price}</div>
            {p.features.map(f => <div key={f} style={{ fontSize: 11, color: p.fc, marginBottom: 3 }}>✓ {f}</div>)}
          </div>
        ))}
      </div>
      <div style={{ fontSize: 14, fontWeight: 700, color: "#1A0F0A", marginBottom: 12 }}>Premium Members ({premiumUsers.length})</div>
      {premiumUsers.map(u => (
        <div key={u.id} style={S.userRow}>
          <Avatar u={u} size={40} />
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 14, fontWeight: 700, color: "#1A0F0A" }}>{u.name}</div>
            <div style={{ fontSize: 12, color: "#8A7067" }}>{u.profession}</div>
          </div>
          <span style={{ background: "#FEF3C7", color: "#92400E", fontSize: 11, fontWeight: 700, borderRadius: 20, padding: "2px 10px" }}>⭐ Gold</span>
        </div>
      ))}
    </div>
  );
}

function Settings() {
  const [notif, setNotif] = useState(true);
  const [autoVerify, setAutoVerify] = useState(false);
  const [maintenance, setMaintenance] = useState(false);

  const Toggle = ({ val, onChange }) => (
    <div onClick={() => onChange(!val)} style={{ width: 44, height: 24, borderRadius: 12, background: val ? "#B5451B" : "#D1D5DB", cursor: "pointer", position: "relative", transition: "background 0.2s", flexShrink: 0 }}>
      <div style={{ width: 18, height: 18, borderRadius: "50%", background: "#fff", position: "absolute", top: 3, left: val ? 23 : 3, transition: "left 0.2s", boxShadow: "0 1px 4px rgba(0,0,0,0.2)" }} />
    </div>
  );

  return (
    <div>
      <div style={S.pageTitle}>Settings</div>
      <div style={{ background: "#fff", borderRadius: 16, overflow: "hidden", boxShadow: "0 2px 12px rgba(0,0,0,0.06)", border: "1px solid #F0EAE0", marginBottom: 16 }}>
        {[
          { label: "Push Notifications", sub: "Alerts for reports & new users", val: notif, set: setNotif },
          { label: "Auto-verify Profiles", sub: "Verify using ID documents", val: autoVerify, set: setAutoVerify },
          { label: "Maintenance Mode", sub: "Disable user access temporarily", val: maintenance, set: setMaintenance },
        ].map(({ label, sub, val, set }, i, arr) => (
          <div key={label} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "16px 18px", borderBottom: i < arr.length - 1 ? "1px solid #F9F3EE" : "none" }}>
            <div>
              <div style={{ fontSize: 14, fontWeight: 600, color: "#1A0F0A" }}>{label}</div>
              <div style={{ fontSize: 12, color: "#8A7067" }}>{sub}</div>
            </div>
            <Toggle val={val} onChange={set} />
          </div>
        ))}
      </div>
      <div style={{ background: "#fff", borderRadius: 16, overflow: "hidden", boxShadow: "0 2px 12px rgba(0,0,0,0.06)", border: "1px solid #F0EAE0" }}>
        {["Export User Data", "Backup Database", "View Audit Logs", "Manage Subscriptions"].map((item, i, arr) => (
          <div key={item} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "14px 18px", borderBottom: i < arr.length - 1 ? "1px solid #F9F3EE" : "none", cursor: "pointer" }}>
            <span style={{ fontSize: 14, color: "#3D2B22" }}>{item}</span>
            <span style={{ color: "#BBA99A" }}>›</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Main App ──────────────────────────────────────────────────────────────────
export default function AdminDashboard() {
  const [tab, setTab] = useState("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [loggedIn, setLoggedIn] = useState(false);
  const [loginForm, setLoginForm] = useState({ email: "", password: "", error: "" });

  // Login screen
  if (!loggedIn) {
    return (
      <div style={{ minHeight: "100vh", background: "linear-gradient(135deg, #1A0F0A 0%, #3D1A0F 50%, #1A0F0A 100%)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'Palatino Linotype', Georgia, serif" }}>
        <div style={{ background: "#FDFAF6", borderRadius: 24, padding: "40px 36px", width: 360, boxShadow: "0 32px 80px rgba(0,0,0,0.4)" }}>
          <div style={{ textAlign: "center", marginBottom: 28 }}>
            <div style={{ fontSize: 32, fontWeight: 800, color: "#B5451B", letterSpacing: 1 }}>विवाह</div>
            <div style={{ fontSize: 13, color: "#BBA99A", letterSpacing: 3, textTransform: "uppercase", marginTop: 2 }}>Admin Portal</div>
          </div>
          {loginForm.error && <div style={{ background: "#FEE2E2", color: "#991B1B", borderRadius: 10, padding: "8px 14px", fontSize: 13, marginBottom: 14 }}>{loginForm.error}</div>}
          <div style={{ marginBottom: 14 }}>
            <label style={S.label}>Email</label>
            <input style={S.input} type="email" placeholder="admin@vivah.com" value={loginForm.email} onChange={e => setLoginForm(p => ({ ...p, email: e.target.value }))} />
          </div>
          <div style={{ marginBottom: 22 }}>
            <label style={S.label}>Password</label>
            <input style={S.input} type="password" placeholder="••••••••" value={loginForm.password} onChange={e => setLoginForm(p => ({ ...p, password: e.target.value }))} />
          </div>
          <button style={S.loginBtn} onClick={() => {
            if (loginForm.email === "admin@vivah.com" && loginForm.password === "admin123") {
              setLoggedIn(true);
            } else {
              setLoginForm(p => ({ ...p, error: "Invalid credentials. Try admin@vivah.com / admin123" }));
            }
          }}>Sign In →</button>
          <div style={{ textAlign: "center", fontSize: 12, color: "#BBA99A", marginTop: 16 }}>Demo: admin@vivah.com / admin123</div>
        </div>
      </div>
    );
  }

  const screens = { dashboard: <Dashboard />, users: <Users />, reports: <Reports />, premium: <Premium />, settings: <Settings /> };

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "#F7F1EB", fontFamily: "'Palatino Linotype', Georgia, serif" }}>
      {/* Sidebar */}
      <div style={{ width: sidebarOpen ? 220 : 64, background: "#1A0F0A", transition: "width 0.25s", display: "flex", flexDirection: "column", flexShrink: 0 }}>
        <div style={{ padding: sidebarOpen ? "28px 20px 20px" : "28px 12px 20px", borderBottom: "1px solid rgba(255,255,255,0.08)" }}>
          {sidebarOpen ? (
            <div>
              <div style={{ fontSize: 22, fontWeight: 800, color: "#E8A598", letterSpacing: 1 }}>विवाह</div>
              <div style={{ fontSize: 10, color: "rgba(255,255,255,0.4)", letterSpacing: 2, marginTop: 2 }}>ADMIN PANEL</div>
            </div>
          ) : (
            <div style={{ fontSize: 18, fontWeight: 800, color: "#E8A598", textAlign: "center" }}>V</div>
          )}
        </div>
        <div style={{ flex: 1, padding: "12px 8px" }}>
          {NAV.map(n => (
            <button key={n.id} onClick={() => setTab(n.id)} style={{
              width: "100%", display: "flex", alignItems: "center", gap: 10, padding: sidebarOpen ? "10px 12px" : "10px 0", justifyContent: sidebarOpen ? "flex-start" : "center",
              background: tab === n.id ? "rgba(181,69,27,0.25)" : "none", border: "none", borderRadius: 10,
              color: tab === n.id ? "#E8A598" : "rgba(255,255,255,0.5)", cursor: "pointer", marginBottom: 2,
              fontSize: 14, fontFamily: "inherit", fontWeight: tab === n.id ? 700 : 400,
              transition: "all 0.15s",
            }}>
              <span style={{ fontSize: 18, flexShrink: 0 }}>{n.icon}</span>
              {sidebarOpen && <span>{n.label}</span>}
            </button>
          ))}
        </div>
        <div style={{ padding: "12px 8px", borderTop: "1px solid rgba(255,255,255,0.08)" }}>
          <button onClick={() => setLoggedIn(false)} style={{
            width: "100%", display: "flex", alignItems: "center", gap: 10, padding: sidebarOpen ? "10px 12px" : "10px 0", justifyContent: sidebarOpen ? "flex-start" : "center",
            background: "none", border: "none", color: "rgba(255,255,255,0.4)", cursor: "pointer", fontSize: 14, fontFamily: "inherit", borderRadius: 10,
          }}>
            <span style={{ fontSize: 18 }}>🚪</span>
            {sidebarOpen && <span>Sign Out</span>}
          </button>
        </div>
      </div>

      {/* Main */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0 }}>
        {/* Topbar */}
        <div style={{ background: "#FDFAF6", borderBottom: "1px solid #F0EAE0", padding: "0 24px", height: 60, display: "flex", alignItems: "center", justifyContent: "space-between", boxShadow: "0 1px 6px rgba(0,0,0,0.05)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <button onClick={() => setSidebarOpen(o => !o)} style={{ background: "none", border: "none", fontSize: 18, cursor: "pointer", color: "#8A7067" }}>☰</button>
            <span style={{ fontSize: 15, fontWeight: 700, color: "#1A0F0A", textTransform: "capitalize" }}>{tab}</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div style={{ position: "relative" }}>
              <span style={{ fontSize: 20, cursor: "pointer" }}>🔔</span>
              <div style={{ position: "absolute", top: -2, right: -2, width: 8, height: 8, borderRadius: "50%", background: "#EF4444" }} />
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <div style={{ width: 34, height: 34, borderRadius: "50%", background: "linear-gradient(135deg, #B5451B, #E8A598)", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontWeight: 700, fontSize: 14 }}>A</div>
              <div>
                <div style={{ fontSize: 13, fontWeight: 700, color: "#1A0F0A" }}>Admin</div>
                <div style={{ fontSize: 11, color: "#8A7067" }}>Super Admin</div>
              </div>
            </div>
          </div>
        </div>
        {/* Content */}
        <div style={{ flex: 1, overflowY: "auto", padding: 24 }}>
          {screens[tab]}
        </div>
      </div>
    </div>
  );
}

// ── Styles ───────────────────────────────────────────────────────────────────
const S = {
  pageTitle: { fontSize: 22, fontWeight: 800, color: "#1A0F0A", marginBottom: 20, letterSpacing: -0.5 },
  backBtn: { background: "none", border: "none", color: "#B5451B", fontWeight: 600, fontSize: 14, cursor: "pointer", fontFamily: "inherit", marginBottom: 16, padding: 0 },
  userRow: { background: "#fff", borderRadius: 14, padding: "12px 14px", marginBottom: 8, display: "flex", alignItems: "center", gap: 12, boxShadow: "0 1px 6px rgba(0,0,0,0.04)", cursor: "pointer", border: "1px solid #F5EDE8" },
  searchInput: { flex: 1, background: "#fff", border: "1px solid #F0E8E2", borderRadius: 12, padding: "9px 14px", fontSize: 13, outline: "none", fontFamily: "'Palatino Linotype', Georgia, serif", color: "#1A0F0A", minWidth: 180 },
  filterChip: { background: "#fff", border: "1px solid #F0E8E2", borderRadius: 20, padding: "6px 14px", fontSize: 12, cursor: "pointer", fontFamily: "inherit", color: "#8A7067" },
  filterChipActive: { background: "#B5451B", border: "1px solid #B5451B", color: "#fff" },
  actionBtn: { borderRadius: 10, padding: "7px 14px", fontSize: 12, fontWeight: 700, cursor: "pointer", border: "none", fontFamily: "inherit" },
  miniStat: { borderRadius: 12, padding: "10px 16px", display: "flex", gap: 8, alignItems: "center", fontSize: 18 },
  label: { display: "block", fontSize: 12, fontWeight: 600, color: "#5A4A40", marginBottom: 6, letterSpacing: 0.3 },
  input: { width: "100%", background: "#FFF5F0", border: "1px solid #F0E8E2", borderRadius: 12, padding: "11px 14px", fontSize: 14, outline: "none", fontFamily: "inherit", color: "#1A0F0A", boxSizing: "border-box" },
  loginBtn: { width: "100%", background: "#B5451B", color: "#fff", border: "none", borderRadius: 14, padding: "13px", fontSize: 15, fontWeight: 700, cursor: "pointer", fontFamily: "inherit" },
};