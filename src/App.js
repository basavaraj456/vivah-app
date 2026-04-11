// src/App.js
import { useState, useEffect } from "react";
import { auth, db } from "./firebase";
import { signOut } from "firebase/auth";
import {
  collection, getDocs, query, where, doc,
  updateDoc, arrayUnion, arrayRemove,
  addDoc, serverTimestamp, onSnapshot, orderBy
} from "firebase/firestore";
import { useAuth } from "./useAuth";
import LoginScreen from "./Loginscreen";
import VivahOnboarding from "./VivahOnboarding";

const ADMIN_EMAIL = "admin@vivah.com"; // 👈 Change to your email

// ── Helpers ───────────────────────────────────────────────────────────────────
function calculateAge(dob) {
  if (!dob) return null;
  return Math.floor((Date.now() - new Date(dob).getTime()) / (1000 * 60 * 60 * 24 * 365.25));
}

const COLORS = ["#E8A598","#A8C5DA","#B5D5C5","#D4B5E8","#F5B8C4","#AAD4E8","#C8E6C9","#F0C9A0"];
function Avatar({ name = "", size = 64 }) {
  const initials = name.split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase() || "?";
  const color = COLORS[name.charCodeAt(0) % COLORS.length];
  return (
    <div style={{ width: size, height: size, borderRadius: "50%", background: `linear-gradient(135deg, ${color}, ${color}99)`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: size * 0.32, fontWeight: 700, color: "#fff", flexShrink: 0, border: "2px solid rgba(255,255,255,0.6)" }}>
      {initials}
    </div>
  );
}

function LoadingScreen() {
  return (
    <div style={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "100vh", background: "#F0EBE3", fontFamily: "Georgia, serif" }}>
      <div style={{ textAlign: "center" }}>
        <div style={{ fontSize: 40, fontWeight: 800, color: "#B5451B", marginBottom: 8 }}>विवाह</div>
        <div style={{ fontSize: 13, color: "#BBA99A", letterSpacing: 2 }}>Loading...</div>
      </div>
    </div>
  );
}

// ── Profile Card ──────────────────────────────────────────────────────────────
function ProfileCard({ profile, liked, onLike, onView, onSendInterest, interestSent }) {
  return (
    <div style={{ background: "#fff", borderRadius: 20, padding: 16, marginBottom: 14, boxShadow: "0 2px 16px rgba(181,69,27,0.07)", border: "1px solid #F5EDE8" }}>
      <div style={{ display: "flex", gap: 12, marginBottom: 10 }} onClick={() => onView(profile)}>
        <Avatar name={profile.name} size={72} />
        <div style={{ flex: 1, cursor: "pointer" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 2 }}>
            <span style={{ fontSize: 16, fontWeight: 700, color: "#1A0F0A" }}>{profile.name}</span>
            {profile.verified && <span style={{ background: "#22C55E", color: "#fff", fontSize: 9, borderRadius: 8, padding: "1px 5px", fontWeight: 700 }}>✓</span>}
          </div>
          <div style={{ fontSize: 12, color: "#8A7067", marginBottom: 1 }}>{calculateAge(profile.dob)} yrs • {profile.height || "—"}</div>
          <div style={{ fontSize: 12, color: "#8A7067", marginBottom: 2 }}>{profile.profession || "—"}</div>
          <div style={{ fontSize: 12, color: "#B5451B" }}>📍 {profile.city || profile.state || "India"}</div>
        </div>
        <button onClick={e => { e.stopPropagation(); onLike(profile.uid); }} style={{ fontSize: 22, background: "none", border: "none", cursor: "pointer", color: liked ? "#e74c6b" : "#D0B5AC", alignSelf: "flex-start", padding: 4 }}>
          {liked ? "♥" : "♡"}
        </button>
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 10 }}>
        {[profile.religion, profile.motherTongue, profile.diet].filter(Boolean).map(tag => (
          <span key={tag} style={{ background: "#FFF0EB", color: "#B5451B", fontSize: 11, borderRadius: 20, padding: "3px 10px", border: "1px solid #F5DDD4" }}>{tag}</span>
        ))}
      </div>
      {/* Action buttons */}
      <div style={{ display: "flex", gap: 8 }}>
        <button onClick={() => onView(profile)} style={{ flex: 1, background: "#FFF5F0", border: "1px solid #F5DDD4", color: "#B5451B", borderRadius: 12, padding: "9px", fontSize: 13, fontWeight: 600, cursor: "pointer", fontFamily: "inherit" }}>
          View Profile
        </button>
        <button onClick={() => onSendInterest(profile)} disabled={interestSent} style={{ flex: 1, background: interestSent ? "#F5F5F5" : "#B5451B", border: "none", color: interestSent ? "#8A7067" : "#fff", borderRadius: 12, padding: "9px", fontSize: 13, fontWeight: 600, cursor: interestSent ? "not-allowed" : "pointer", fontFamily: "inherit" }}>
          {interestSent ? "✓ Sent" : "💌 Send Interest"}
        </button>
      </div>
    </div>
  );
}

// ── Profile Detail ────────────────────────────────────────────────────────────
function ProfileDetail({ profile, onBack, liked, onLike, onSendInterest, interestSent, isAccepted }) {
  return (
    <div style={{ flex: 1, overflowY: "auto" }}>
      <div style={{ padding: "16px 20px 0" }}>
        <button onClick={onBack} style={{ background: "none", border: "none", color: "#B5451B", fontWeight: 600, fontSize: 14, cursor: "pointer", fontFamily: "inherit", padding: 0 }}>← Back</button>
      </div>
      <div style={{ padding: "12px 20px 24px" }}>
        <div style={{ textAlign: "center", marginBottom: 16, padding: "20px 0", background: "#FFF5F0", borderRadius: 20 }}>
          <Avatar name={profile.name} size={96} />
          <div style={{ fontSize: 22, fontWeight: 700, color: "#1A0F0A", marginTop: 12 }}>{profile.name}</div>
          <div style={{ fontSize: 14, color: "#8A7067" }}>{profile.profession}</div>
          <div style={{ fontSize: 13, color: "#B5451B", marginTop: 4 }}>📍 {profile.city || profile.state || "India"}</div>
          {isAccepted && <div style={{ background: "#D1FAE5", color: "#065F46", borderRadius: 20, padding: "4px 14px", display: "inline-block", fontSize: 12, fontWeight: 600, marginTop: 8 }}>💚 Connected</div>}
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 16 }}>
          {[["🎂 Age", calculateAge(profile.dob) ? `${calculateAge(profile.dob)} yrs` : "—"], ["📏 Height", profile.height || "—"], ["🎓 Education", profile.education || "—"], ["🙏 Religion", profile.religion || "—"], ["💼 Profession", profile.profession || "—"], ["💰 Income", profile.income || "—"], ["🌿 Diet", profile.diet || "—"], ["👨‍👩‍👧‍👦 Family", profile.familyType || "—"]].map(([k, v]) => (
            <div key={k} style={{ background: "#FFF5F0", borderRadius: 14, padding: "10px 12px", border: "1px solid #F5DDD4" }}>
              <div style={{ fontSize: 11, color: "#BBA99A", marginBottom: 3 }}>{k}</div>
              <div style={{ fontSize: 13, fontWeight: 600, color: "#1A0F0A" }}>{v}</div>
            </div>
          ))}
        </div>
        {profile.about && (
          <div style={{ marginBottom: 16 }}>
            <div style={{ fontSize: 14, fontWeight: 700, color: "#1A0F0A", marginBottom: 6 }}>About</div>
            <div style={{ fontSize: 13, color: "#5A4A40", lineHeight: 1.7 }}>{profile.about}</div>
          </div>
        )}
        <div style={{ display: "flex", gap: 10 }}>
          <button onClick={() => onLike(profile.uid)} style={{ flex: 1, padding: "13px", borderRadius: 16, fontSize: 14, fontWeight: 700, cursor: "pointer", border: `2px solid #e74c6b`, background: liked ? "#e74c6b" : "#fff", color: liked ? "#fff" : "#e74c6b", fontFamily: "inherit" }}>
            {liked ? "♥ Liked" : "♡ Like"}
          </button>
          <button onClick={() => onSendInterest(profile)} disabled={interestSent} style={{ flex: 1, padding: "13px", borderRadius: 16, fontSize: 14, fontWeight: 700, cursor: interestSent ? "not-allowed" : "pointer", border: "none", background: interestSent ? "#F5F5F5" : "#B5451B", color: interestSent ? "#8A7067" : "#fff", fontFamily: "inherit" }}>
            {interestSent ? "✓ Interest Sent" : "💌 Send Interest"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Interests Tab ─────────────────────────────────────────────────────────────
function InterestsTab({ currentUid, profiles }) {
  const [received, setReceived] = useState([]);
  const [sent, setSent] = useState([]);
  const [activeTab, setActiveTab] = useState("received");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Listen to received interests
    const q1 = query(
      collection(db, "interests"),
      where("toUid", "==", currentUid),
      orderBy("createdAt", "desc")
    );
    const unsub1 = onSnapshot(q1, snap => {
      setReceived(snap.docs.map(d => ({ id: d.id, ...d.data() })));
      setLoading(false);
    });

    // Listen to sent interests
    const q2 = query(
      collection(db, "interests"),
      where("fromUid", "==", currentUid),
      orderBy("createdAt", "desc")
    );
    const unsub2 = onSnapshot(q2, snap => {
      setSent(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    });

    return () => { unsub1(); unsub2(); };
  }, [currentUid]);

  const handleAccept = async (interest) => {
    try {
      await updateDoc(doc(db, "interests", interest.id), { status: "accepted" });
      // Add to both users' matches
      await updateDoc(doc(db, "users", currentUid), { matches: arrayUnion(interest.fromUid) });
      await updateDoc(doc(db, "users", interest.fromUid), { matches: arrayUnion(currentUid) });
    } catch (err) { console.error(err); }
  };

  const handleReject = async (interest) => {
    try {
      await updateDoc(doc(db, "interests", interest.id), { status: "rejected" });
    } catch (err) { console.error(err); }
  };

  const getProfile = (uid) => profiles.find(p => p.uid === uid);

  const statusBadge = (status) => {
    if (status === "accepted") return { bg: "#D1FAE5", color: "#065F46", text: "✓ Accepted" };
    if (status === "rejected") return { bg: "#FEE2E2", color: "#991B1B", text: "✗ Rejected" };
    return { bg: "#FEF3C7", color: "#92400E", text: "⏳ Pending" };
  };

  const pendingCount = received.filter(r => r.status === "pending").length;

  return (
    <div style={{ padding: 16 }}>
      {/* Tabs */}
      <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
        <button onClick={() => setActiveTab("received")} style={{ flex: 1, padding: "10px", fontSize: 13, fontWeight: activeTab === "received" ? 700 : 400, background: activeTab === "received" ? "#B5451B" : "#fff", color: activeTab === "received" ? "#fff" : "#8A7067", border: "1px solid #F5DDD4", borderRadius: 12, cursor: "pointer", fontFamily: "inherit" }}>
          Received {pendingCount > 0 && <span style={{ background: "#fff", color: "#B5451B", borderRadius: "50%", padding: "1px 6px", fontSize: 11, fontWeight: 700, marginLeft: 4 }}>{pendingCount}</span>}
        </button>
        <button onClick={() => setActiveTab("sent")} style={{ flex: 1, padding: "10px", fontSize: 13, fontWeight: activeTab === "sent" ? 700 : 400, background: activeTab === "sent" ? "#B5451B" : "#fff", color: activeTab === "sent" ? "#fff" : "#8A7067", border: "1px solid #F5DDD4", borderRadius: 12, cursor: "pointer", fontFamily: "inherit" }}>
          Sent ({sent.length})
        </button>
      </div>

      {loading ? (
        <div style={{ textAlign: "center", padding: "40px 0", color: "#8A7067" }}>Loading...</div>
      ) : activeTab === "received" ? (
        received.length === 0 ? (
          <div style={{ textAlign: "center", padding: "48px 24px" }}>
            <div style={{ fontSize: 48, marginBottom: 12 }}>💌</div>
            <div style={{ fontSize: 16, fontWeight: 700, color: "#1A0F0A", marginBottom: 8 }}>No interests yet</div>
            <div style={{ fontSize: 13, color: "#8A7067" }}>When someone sends you interest it will appear here</div>
          </div>
        ) : received.map(interest => {
          const p = getProfile(interest.fromUid);
          const badge = statusBadge(interest.status);
          return (
            <div key={interest.id} style={{ background: "#fff", borderRadius: 18, padding: 14, marginBottom: 12, border: `1px solid ${interest.status === "accepted" ? "#A7F3D0" : interest.status === "rejected" ? "#FECACA" : "#F5EDE8"}` }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 10 }}>
                <Avatar name={p?.name || "?"} size={52} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 15, fontWeight: 700, color: "#1A0F0A" }}>{p?.name || "Unknown"}</div>
                  <div style={{ fontSize: 12, color: "#8A7067" }}>{p?.profession} • {p?.city || p?.state}</div>
                  <div style={{ fontSize: 11, color: "#BBA99A", marginTop: 2 }}>
                    {interest.createdAt?.toDate().toLocaleDateString() || ""}
                  </div>
                </div>
                <span style={{ background: badge.bg, color: badge.color, fontSize: 11, fontWeight: 600, borderRadius: 20, padding: "3px 10px" }}>{badge.text}</span>
              </div>
              {interest.message && (
                <div style={{ background: "#FFF5F0", borderRadius: 10, padding: "8px 12px", fontSize: 13, color: "#5A4A40", marginBottom: 10, fontStyle: "italic" }}>
                  "{interest.message}"
                </div>
              )}
              {interest.status === "pending" && (
                <div style={{ display: "flex", gap: 8 }}>
                  <button onClick={() => handleAccept(interest)} style={{ flex: 1, background: "#D1FAE5", color: "#065F46", border: "none", borderRadius: 12, padding: "10px", fontSize: 13, fontWeight: 700, cursor: "pointer", fontFamily: "inherit" }}>
                    ✓ Accept
                  </button>
                  <button onClick={() => handleReject(interest)} style={{ flex: 1, background: "#FEE2E2", color: "#991B1B", border: "none", borderRadius: 12, padding: "10px", fontSize: 13, fontWeight: 700, cursor: "pointer", fontFamily: "inherit" }}>
                    ✗ Reject
                  </button>
                </div>
              )}
            </div>
          );
        })
      ) : (
        sent.length === 0 ? (
          <div style={{ textAlign: "center", padding: "48px 24px" }}>
            <div style={{ fontSize: 48, marginBottom: 12 }}>💌</div>
            <div style={{ fontSize: 16, fontWeight: 700, color: "#1A0F0A", marginBottom: 8 }}>No interests sent</div>
            <div style={{ fontSize: 13, color: "#8A7067" }}>Browse profiles and send interest to connect</div>
          </div>
        ) : sent.map(interest => {
          const p = getProfile(interest.toUid);
          const badge = statusBadge(interest.status);
          return (
            <div key={interest.id} style={{ background: "#fff", borderRadius: 18, padding: 14, marginBottom: 12, border: "1px solid #F5EDE8" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <Avatar name={p?.name || "?"} size={52} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 15, fontWeight: 700, color: "#1A0F0A" }}>{p?.name || "Unknown"}</div>
                  <div style={{ fontSize: 12, color: "#8A7067" }}>{p?.profession} • {p?.city || p?.state}</div>
                  <div style={{ fontSize: 11, color: "#BBA99A", marginTop: 2 }}>
                    {interest.createdAt?.toDate().toLocaleDateString() || ""}
                  </div>
                </div>
                <span style={{ background: badge.bg, color: badge.color, fontSize: 11, fontWeight: 600, borderRadius: 20, padding: "3px 10px" }}>{badge.text}</span>
              </div>
            </div>
          );
        })
      )}
    </div>
  );
}

// ── Send Interest Modal ───────────────────────────────────────────────────────
function SendInterestModal({ profile, onSend, onClose, loading }) {
  const [message, setMessage] = useState("");
  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", display: "flex", alignItems: "flex-end", justifyContent: "center", zIndex: 1000 }}>
      <div style={{ background: "#FDFAF6", borderRadius: "28px 28px 0 0", padding: "24px 20px 40px", width: "100%", maxWidth: 390 }}>
        <div style={{ textAlign: "center", marginBottom: 20 }}>
          <Avatar name={profile.name} size={60} />
          <div style={{ fontSize: 17, fontWeight: 700, color: "#1A0F0A", marginTop: 10 }}>Send Interest to {profile.name?.split(" ")[0]}</div>
          <div style={{ fontSize: 13, color: "#8A7067", marginTop: 4 }}>Add a personal message (optional)</div>
        </div>
        <textarea
          value={message}
          onChange={e => setMessage(e.target.value)}
          placeholder="e.g. Hi, I came across your profile and would love to connect..."
          maxLength={200}
          style={{ width: "100%", background: "#FFF5F0", border: "1px solid #F0E8E2", borderRadius: 12, padding: "12px 14px", fontSize: 14, outline: "none", fontFamily: "inherit", color: "#1A0F0A", boxSizing: "border-box", height: 90, resize: "none", lineHeight: 1.5, marginBottom: 8 }}
        />
        <div style={{ fontSize: 11, color: "#BBA99A", textAlign: "right", marginBottom: 16 }}>{message.length}/200</div>
        <div style={{ display: "flex", gap: 10 }}>
          <button onClick={onClose} style={{ flex: 1, background: "#F5F5F5", border: "none", borderRadius: 14, padding: "13px", fontSize: 14, fontWeight: 600, cursor: "pointer", fontFamily: "inherit", color: "#8A7067" }}>
            Cancel
          </button>
          <button onClick={() => onSend(message)} disabled={loading} style={{ flex: 2, background: loading ? "#D0B5AC" : "#B5451B", border: "none", borderRadius: 14, padding: "13px", fontSize: 14, fontWeight: 700, cursor: loading ? "not-allowed" : "pointer", fontFamily: "inherit", color: "#fff" }}>
            {loading ? "Sending..." : "💌 Send Interest"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ── My Profile Tab ────────────────────────────────────────────────────────────
function MyProfileTab({ profile, currentUser, onSignOut, onAdminOpen }) {
  const isAdmin = currentUser?.email === ADMIN_EMAIL;
  return (
    <div style={{ padding: 16 }}>
      <div style={{ background: "linear-gradient(135deg, #B5451B, #D4725A)", borderRadius: 20, padding: 24, marginBottom: 16, textAlign: "center" }}>
        <Avatar name={profile?.name || ""} size={72} />
        <div style={{ fontSize: 20, fontWeight: 700, color: "#fff", marginTop: 10 }}>{profile?.name || "My Profile"}</div>
        <div style={{ fontSize: 13, color: "rgba(255,255,255,0.8)", marginTop: 2 }}>{profile?.profession || ""} • {profile?.city || ""}</div>
        <div style={{ marginTop: 8, fontSize: 12, color: "rgba(255,255,255,0.7)" }}>{currentUser?.email}</div>
      </div>
      {isAdmin && (
        <div onClick={onAdminOpen} style={{ background: "#1A0F0A", borderRadius: 14, padding: "14px 16px", marginBottom: 8, display: "flex", alignItems: "center", gap: 12, cursor: "pointer", border: "2px solid #B5451B" }}>
          <span style={{ fontSize: 18, width: 28, textAlign: "center" }}>⚙</span>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 15, color: "#E8A598", fontWeight: 700 }}>Admin Panel</div>
            <div style={{ fontSize: 11, color: "rgba(255,255,255,0.5)", marginTop: 1 }}>Manage users, verify profiles</div>
          </div>
          <span style={{ background: "#B5451B", color: "#fff", fontSize: 10, borderRadius: 20, padding: "2px 8px", fontWeight: 700 }}>ADMIN</span>
        </div>
      )}
      {[["👤", "Edit Profile"], ["🔒", "Privacy Settings"], ["🔔", "Notifications"], ["❓", "Help & Support"]].map(([icon, label]) => (
        <div key={label} style={{ background: "#fff", borderRadius: 14, padding: "14px 16px", marginBottom: 8, display: "flex", alignItems: "center", gap: 12, cursor: "pointer", border: "1px solid #F5EDE8" }}>
          <span style={{ fontSize: 18, width: 28, textAlign: "center" }}>{icon}</span>
          <span style={{ flex: 1, fontSize: 15, color: "#1A0F0A" }}>{label}</span>
          <span style={{ color: "#BBA99A", fontSize: 20 }}>›</span>
        </div>
      ))}
      <div onClick={onSignOut} style={{ background: "#FEE2E2", borderRadius: 14, padding: "14px 16px", marginTop: 8, display: "flex", alignItems: "center", gap: 12, cursor: "pointer" }}>
        <span style={{ fontSize: 18, width: 28, textAlign: "center" }}>🚪</span>
        <span style={{ flex: 1, fontSize: 15, color: "#991B1B", fontWeight: 600 }}>Sign Out</span>
      </div>
    </div>
  );
}

// ── Admin Dashboard ───────────────────────────────────────────────────────────
function AdminDashboard({ onBack, currentUserEmail }) {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setAdminTab] = useState("users");
  const [stats, setStats] = useState({ total: 0, complete: 0, today: 0 });

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const snapshot = await getDocs(collection(db, "users"));
        const all = snapshot.docs.map(d => d.data());
        setUsers(all);
        const today = new Date(); today.setHours(0,0,0,0);
        setStats({ total: all.length, complete: all.filter(u => u.profileComplete).length, today: all.filter(u => u.createdAt?.toDate() >= today).length });
      } catch (err) { console.error(err); }
      setLoading(false);
    };
    fetchUsers();
  }, []);

  const blockUser = async (uid) => {
    await updateDoc(doc(db, "users", uid), { blocked: true });
    setUsers(prev => prev.map(u => u.uid === uid ? { ...u, blocked: true } : u));
  };

  const unblockUser = async (uid) => {
    await updateDoc(doc(db, "users", uid), { blocked: false });
    setUsers(prev => prev.map(u => u.uid === uid ? { ...u, blocked: false } : u));
  };

  const verifyUser = async (uid) => {
    await updateDoc(doc(db, "users", uid), { verified: true });
    setUsers(prev => prev.map(u => u.uid === uid ? { ...u, verified: true } : u));
  };

  return (
    <div style={{ flex: 1, overflowY: "auto", background: "#F7F1EB" }}>
      <div style={{ background: "#1A0F0A", padding: "52px 20px 16px", display: "flex", alignItems: "center", gap: 12 }}>
        <button onClick={onBack} style={{ background: "none", border: "none", color: "#E8A598", fontSize: 13, fontWeight: 600, cursor: "pointer", fontFamily: "inherit" }}>← Back</button>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 16, fontWeight: 700, color: "#E8A598" }}>Admin Panel</div>
          <div style={{ fontSize: 11, color: "rgba(255,255,255,0.4)" }}>{currentUserEmail}</div>
        </div>
        <div style={{ background: "#B5451B", borderRadius: 20, padding: "3px 10px", fontSize: 11, color: "#fff", fontWeight: 600 }}>ADMIN</div>
      </div>
      <div style={{ padding: 16 }}>
        <div style={{ display: "flex", gap: 10, marginBottom: 16 }}>
          {[["👥", stats.total, "Total"], ["✓", stats.complete, "Complete"], ["🆕", stats.today, "Today"]].map(([icon, val, label]) => (
            <div key={label} style={{ flex: 1, background: "#fff", borderRadius: 14, padding: "12px 8px", textAlign: "center", border: "1px solid #F5EDE8" }}>
              <div style={{ fontSize: 18 }}>{icon}</div>
              <div style={{ fontSize: 20, fontWeight: 700, color: "#B5451B" }}>{val}</div>
              <div style={{ fontSize: 11, color: "#8A7067" }}>{label}</div>
            </div>
          ))}
        </div>
        <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
          {["users", "pending", "blocked"].map(t => (
            <button key={t} onClick={() => setAdminTab(t)} style={{ flex: 1, padding: "8px", fontSize: 12, fontWeight: activeTab === t ? 700 : 400, background: activeTab === t ? "#B5451B" : "#fff", color: activeTab === t ? "#fff" : "#8A7067", border: "1px solid #F5DDD4", borderRadius: 10, cursor: "pointer", fontFamily: "inherit", textTransform: "capitalize" }}>
              {t === "users" ? "All" : t === "pending" ? "Unverified" : "Blocked"}
            </button>
          ))}
        </div>
        {loading ? <div style={{ textAlign: "center", padding: "40px 0", color: "#8A7067" }}>Loading...</div> :
          users.filter(u => {
            if (activeTab === "pending") return !u.verified && !u.blocked;
            if (activeTab === "blocked") return u.blocked;
            return true;
          }).map(u => (
            <div key={u.uid} style={{ background: "#fff", borderRadius: 16, padding: 14, marginBottom: 10, border: `1px solid ${u.blocked ? "#FECACA" : "#F5EDE8"}` }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
                <Avatar name={u.name || "?"} size={44} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 14, fontWeight: 700, color: "#1A0F0A", display: "flex", alignItems: "center", gap: 6 }}>
                    {u.name || "No name"}
                    {u.verified && <span style={{ background: "#D1FAE5", color: "#065F46", fontSize: 10, borderRadius: 8, padding: "1px 6px" }}>✓</span>}
                    {u.blocked && <span style={{ background: "#FEE2E2", color: "#991B1B", fontSize: 10, borderRadius: 8, padding: "1px 6px" }}>Blocked</span>}
                  </div>
                  <div style={{ fontSize: 12, color: "#8A7067" }}>{u.email}</div>
                  <div style={{ fontSize: 12, color: "#8A7067" }}>{u.profession || "—"} • {u.city || "—"}</div>
                </div>
                <div style={{ fontSize: 11, color: u.profileComplete ? "#22C55E" : "#F59E0B", fontWeight: 600 }}>{u.profileComplete ? "✓" : "⚠"}</div>
              </div>
              <div style={{ display: "flex", gap: 8 }}>
                {!u.verified && !u.blocked && <button onClick={() => verifyUser(u.uid)} style={{ flex: 1, background: "#D1FAE5", color: "#065F46", border: "none", borderRadius: 10, padding: "7px", fontSize: 12, fontWeight: 700, cursor: "pointer", fontFamily: "inherit" }}>✓ Verify</button>}
                {!u.blocked ? <button onClick={() => blockUser(u.uid)} style={{ flex: 1, background: "#FEE2E2", color: "#991B1B", border: "none", borderRadius: 10, padding: "7px", fontSize: 12, fontWeight: 700, cursor: "pointer", fontFamily: "inherit" }}>🚫 Block</button>
                : <button onClick={() => unblockUser(u.uid)} style={{ flex: 1, background: "#D1FAE5", color: "#065F46", border: "none", borderRadius: 10, padding: "7px", fontSize: 12, fontWeight: 700, cursor: "pointer", fontFamily: "inherit" }}>✓ Unblock</button>}
              </div>
            </div>
          ))
        }
      </div>
    </div>
  );
}

// ── Nav ───────────────────────────────────────────────────────────────────────
const NAV = [
  { id: "home",      icon: "⌂",  label: "Home"      },
  { id: "interests", icon: "💌", label: "Interests"  },
  { id: "search",    icon: "🔍", label: "Search"     },
  { id: "profile",   icon: "◉",  label: "Profile"   },
];

// ── Main App ──────────────────────────────────────────────────────────────────
function MatrimonyApp({ currentUser, currentProfile, onSignOut }) {
  const [tab, setTab] = useState("home");
  const [profiles, setProfiles] = useState([]);
  const [loadingProfiles, setLoadingProfiles] = useState(true);
  const [likedIds, setLikedIds] = useState(currentProfile?.likes || []);
  const [selectedProfile, setSelectedProfile] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [showAdmin, setShowAdmin] = useState(false);
  const [interestModal, setInterestModal] = useState(null);
  const [sendingInterest, setSendingInterest] = useState(false);
  const [sentInterests, setSentInterests] = useState([]);
  const [pendingCount, setPendingCount] = useState(0);

  useEffect(() => {
    const fetchProfiles = async () => {
      try {
        const q = query(collection(db, "users"), where("profileComplete", "==", true));
        const snapshot = await getDocs(q);
        setProfiles(snapshot.docs.map(d => d.data()).filter(p => p.uid !== currentUser.uid && !p.blocked));
      } catch (err) { console.error(err); }
      setLoadingProfiles(false);
    };
    fetchProfiles();

    // Track sent interests
    const q2 = query(collection(db, "interests"), where("fromUid", "==", currentUser.uid));
    const unsub = onSnapshot(q2, snap => setSentInterests(snap.docs.map(d => d.data().toUid)));

    // Track pending received interests count
    const q3 = query(collection(db, "interests"), where("toUid", "==", currentUser.uid), where("status", "==", "pending"));
    const unsub2 = onSnapshot(q3, snap => setPendingCount(snap.size));

    return () => { unsub(); unsub2(); };
  }, [currentUser.uid]);

  const handleLike = async (uid) => {
    const isLiked = likedIds.includes(uid);
    setLikedIds(isLiked ? likedIds.filter(x => x !== uid) : [...likedIds, uid]);
    try {
      await updateDoc(doc(db, "users", currentUser.uid), { likes: isLiked ? arrayRemove(uid) : arrayUnion(uid) });
    } catch (err) { console.error(err); }
  };

  const handleSendInterest = async (message) => {
    if (!interestModal) return;
    setSendingInterest(true);
    try {
      await addDoc(collection(db, "interests"), {
        fromUid: currentUser.uid,
        fromName: currentProfile?.name || "",
        toUid: interestModal.uid,
        toName: interestModal.name || "",
        message: message || "",
        status: "pending",
        createdAt: serverTimestamp(),
      });
      setInterestModal(null);
    } catch (err) { console.error(err); }
    setSendingInterest(false);
  };

  const filtered = profiles.filter(p =>
    p.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.profession?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.city?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (showAdmin) return <div style={appShell}><div style={appContainer}><AdminDashboard onBack={() => setShowAdmin(false)} currentUserEmail={currentUser.email} /></div></div>;

  if (selectedProfile) return (
    <div style={appShell}><div style={appContainer}>
      <ProfileDetail
        profile={selectedProfile} onBack={() => setSelectedProfile(null)}
        liked={likedIds.includes(selectedProfile.uid)} onLike={handleLike}
        onSendInterest={(p) => setInterestModal(p)}
        interestSent={sentInterests.includes(selectedProfile.uid)}
        isAccepted={currentProfile?.matches?.includes(selectedProfile.uid)}
      />
    </div></div>
  );

  return (
    <div style={appShell}>
      <div style={appContainer}>
        {/* Header */}
        <div style={{ padding: "52px 20px 14px", background: "#FDFAF6", display: "flex", alignItems: "center", justifyContent: "space-between", borderBottom: "1px solid #F0EAE0", flexShrink: 0 }}>
          <div style={{ display: "flex", alignItems: "baseline", gap: 6 }}>
            <span style={{ fontSize: 22, fontWeight: 700, color: "#B5451B", letterSpacing: 1 }}>विवाह</span>
            <span style={{ fontSize: 13, color: "#B5451B99", letterSpacing: 2, textTransform: "uppercase" }}>Vivah</span>
          </div>
          <Avatar name={currentProfile?.name || ""} size={34} />
        </div>

        <div style={{ flex: 1, overflowY: "auto" }}>
          {/* HOME */}
          {tab === "home" && (
            <div style={{ padding: 16 }}>
              <div style={{ background: "linear-gradient(135deg, #B5451B, #D4725A)", borderRadius: 20, padding: "20px", marginBottom: 16, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <div>
                  <div style={{ fontSize: 18, fontWeight: 700, color: "#fff", marginBottom: 4 }}>Welcome, {currentProfile?.name?.split(" ")[0] || "User"}!</div>
                  <div style={{ fontSize: 13, color: "rgba(255,255,255,0.8)" }}>{profiles.length} profiles available ✨</div>
                </div>
                <div style={{ fontSize: 44 }}>💑</div>
              </div>
              <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
                {[[profiles.length, "Profiles"], [sentInterests.length, "Interests Sent"], [pendingCount, "New Requests"]].map(([val, label]) => (
                  <div key={label} style={{ flex: 1, background: "#FFF5F0", borderRadius: 14, padding: "10px 6px", textAlign: "center", border: "1px solid #F5DDD4" }}>
                    <div style={{ fontSize: 18, fontWeight: 700, color: "#B5451B" }}>{val}</div>
                    <div style={{ fontSize: 10, color: "#BBA99A" }}>{label}</div>
                  </div>
                ))}
              </div>
              <div style={{ fontSize: 15, fontWeight: 700, color: "#1A0F0A", marginBottom: 12 }}>Suggested for You</div>
              {loadingProfiles ? (
                <div style={{ textAlign: "center", padding: "40px 0", color: "#8A7067" }}>Loading profiles...</div>
              ) : profiles.length === 0 ? (
                <div style={{ textAlign: "center", padding: "40px 24px" }}>
                  <div style={{ fontSize: 48, marginBottom: 12 }}>👥</div>
                  <div style={{ fontSize: 16, fontWeight: 700, color: "#1A0F0A", marginBottom: 8 }}>No profiles yet</div>
                  <div style={{ fontSize: 13, color: "#8A7067" }}>Share the app with friends to get started!</div>
                </div>
              ) : filtered.map(p => (
                <ProfileCard key={p.uid} profile={p} liked={likedIds.includes(p.uid)} onLike={handleLike} onView={setSelectedProfile} onSendInterest={(p) => setInterestModal(p)} interestSent={sentInterests.includes(p.uid)} />
              ))}
            </div>
          )}

          {/* INTERESTS */}
          {tab === "interests" && <InterestsTab currentUid={currentUser.uid} profiles={profiles} />}

          {/* SEARCH */}
          {tab === "search" && (
            <div style={{ padding: 16 }}>
              <div style={{ background: "#fff", borderRadius: 14, display: "flex", alignItems: "center", padding: "10px 14px", gap: 10, border: "1px solid #F0E8E2", marginBottom: 12 }}>
                <span style={{ fontSize: 16, color: "#BBA99A" }}>🔍</span>
                <input style={{ flex: 1, border: "none", outline: "none", fontSize: 14, color: "#1A0F0A", background: "transparent", fontFamily: "inherit" }} placeholder="Search by name, profession, city..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
              </div>
              <div style={{ fontSize: 12, color: "#8A7067", marginBottom: 12 }}>{filtered.length} profiles found</div>
              {filtered.map(p => <ProfileCard key={p.uid} profile={p} liked={likedIds.includes(p.uid)} onLike={handleLike} onView={setSelectedProfile} onSendInterest={(p) => setInterestModal(p)} interestSent={sentInterests.includes(p.uid)} />)}
            </div>
          )}

          {/* PROFILE */}
          {tab === "profile" && <MyProfileTab profile={currentProfile} currentUser={currentUser} onSignOut={onSignOut} onAdminOpen={() => setShowAdmin(true)} />}
        </div>

        {/* Bottom Nav */}
        <div style={{ height: 82, background: "#FDFAF6", borderTop: "1px solid #F0EAE0", display: "flex", alignItems: "center", justifyContent: "space-around", paddingBottom: 8, flexShrink: 0 }}>
          {NAV.map(n => (
            <button key={n.id} onClick={() => setTab(n.id)} style={{ background: tab === n.id ? "#FFF0EB" : "none", border: "none", display: "flex", flexDirection: "column", alignItems: "center", gap: 3, cursor: "pointer", padding: "6px 14px", borderRadius: 12, position: "relative" }}>
              <span style={{ fontSize: 20, color: tab === n.id ? "#B5451B" : "#BBA99A" }}>{n.icon}</span>
              {n.id === "interests" && pendingCount > 0 && (
                <div style={{ position: "absolute", top: 2, right: 8, width: 16, height: 16, background: "#e74c6b", borderRadius: "50%", fontSize: 9, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700 }}>{pendingCount}</div>
              )}
              <span style={{ fontSize: 10, color: tab === n.id ? "#B5451B" : "#BBA99A", fontWeight: tab === n.id ? 600 : 400 }}>{n.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Interest Modal */}
      {interestModal && (
        <SendInterestModal profile={interestModal} onSend={handleSendInterest} onClose={() => setInterestModal(null)} loading={sendingInterest} />
      )}
    </div>
  );
}

const appShell = { display: "flex", justifyContent: "center", alignItems: "center", minHeight: "100vh", background: "#F0EBE3", fontFamily: "'Palatino Linotype', Georgia, serif" };
const appContainer = { width: 390, height: 844, background: "#FDFAF6", borderRadius: 44, overflow: "hidden", display: "flex", flexDirection: "column", boxShadow: "0 32px 80px rgba(0,0,0,0.18)" };

// ── Root ──────────────────────────────────────────────────────────────────────
export default function App() {
  const { user, profile, loading } = useAuth();
  const [forceOnboarding, setForceOnboarding] = useState(false);
  const handleSignOut = async () => await signOut(auth);
  if (loading) return <LoadingScreen />;
  if (!user) return <LoginScreen onLogin={(_, profileComplete) => { if (!profileComplete) setForceOnboarding(true); }} />;
  if (forceOnboarding || (user && profile && !profile.profileComplete)) return <VivahOnboarding uid={user.uid} email={user.email} onComplete={() => setForceOnboarding(false)} />;
  if (user && !profile) return <VivahOnboarding uid={user.uid} email={user.email} onComplete={() => {}} />;
  return <MatrimonyApp currentUser={user} currentProfile={profile} onSignOut={handleSignOut} />;
}