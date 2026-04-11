// src/App.js
import { useState } from "react";
import { useAuth } from "./useAuth";
import LoginScreen from "./LoginScreen";

// Import your existing screens
// import VivahOnboarding from "./VivahOnboarding";
// import MatrimonyApp from "./MatrimonyApp";

export default function App() {
  const { user, profile, loading } = useAuth();
  const [screen, setScreen] = useState(null); // null | "onboarding" | "app"

  // ── Loading spinner ───────────────────────────────────────
  if (loading) {
    return (
      <div style={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "100vh", background: "#F0EBE3", fontFamily: "Georgia, serif" }}>
        <div style={{ textAlign: "center" }}>
          <div style={{ fontSize: 36, fontWeight: 800, color: "#B5451B", marginBottom: 12 }}>विवाह</div>
          <div style={{ fontSize: 13, color: "#BBA99A" }}>Loading...</div>
        </div>
      </div>
    );
  }

  // ── Not logged in → show Login ────────────────────────────
  if (!user) {
    return (
      <LoginScreen
        onLogin={(firebaseUser, profileComplete) => {
          if (!profileComplete) {
            setScreen("onboarding");
          } else {
            setScreen("app");
          }
        }}
      />
    );
  }

  // ── Logged in but profile not complete → Onboarding ───────
  if (screen === "onboarding" || (user && profile && !profile.profileComplete)) {
    return (
      <div style={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "100vh", background: "#F0EBE3", fontFamily: "Georgia, serif" }}>
        <div style={{ textAlign: "center", padding: 40 }}>
          <div style={{ fontSize: 36, fontWeight: 800, color: "#B5451B", marginBottom: 12 }}>विवाह</div>
          <div style={{ fontSize: 16, color: "#1A0F0A", marginBottom: 8 }}>Welcome! Let's complete your profile.</div>
          <div style={{ fontSize: 13, color: "#8A7067", marginBottom: 24 }}>Paste VivahOnboarding component here</div>
          {/* Replace this div with: <VivahOnboarding uid={user.uid} onComplete={() => setScreen("app")} /> */}
          <button
            onClick={() => setScreen("app")}
            style={{ background: "#B5451B", color: "#fff", border: "none", borderRadius: 14, padding: "12px 28px", fontSize: 15, fontWeight: 700, cursor: "pointer", fontFamily: "inherit" }}>
            Skip to App →
          </button>
        </div>
      </div>
    );
  }

  // ── Logged in + profile complete → Main App ───────────────
  return (
    <div style={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "100vh", background: "#F0EBE3", fontFamily: "Georgia, serif" }}>
      <div style={{ textAlign: "center", padding: 40 }}>
        <div style={{ fontSize: 36, fontWeight: 800, color: "#B5451B", marginBottom: 12 }}>विवाह</div>
        <div style={{ fontSize: 16, color: "#1A0F0A", marginBottom: 8 }}>
          Welcome back, {profile?.name || user.phoneNumber}! 👋
        </div>
        <div style={{ fontSize: 13, color: "#8A7067", marginBottom: 24 }}>You are logged in successfully.</div>
        {/* Replace this div with: <MatrimonyApp uid={user.uid} profile={profile} /> */}
        <button
          onClick={() => { import("firebase/auth").then(({ signOut }) => signOut(import("./firebase").then(m => m.auth))); }}
          style={{ background: "none", border: "1px solid #B5451B", color: "#B5451B", borderRadius: 14, padding: "10px 24px", fontSize: 14, cursor: "pointer", fontFamily: "inherit" }}>
          Sign Out
        </button>
      </div>
    </div>
  );
}
