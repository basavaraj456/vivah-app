// src/App.js
import { useState } from "react";
import { auth } from "./firebase";
import { signOut } from "firebase/auth";
import { useAuth } from "./useAuth";
import LoginScreen from "./LoginScreen";
import VivahOnboarding from "./VivahOnboarding";

// ── Loading Screen ────────────────────────────────────────────────────────────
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

// ── Main App Placeholder ──────────────────────────────────────────────────────
// Replace this with your actual MatrimonyApp component
function MainApp({ profile, onSignOut }) {
  return (
    <div style={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "100vh", background: "#F0EBE3", fontFamily: "Georgia, serif" }}>
      <div style={{ width: 390, background: "#FDFAF6", borderRadius: 44, padding: "52px 28px 40px", boxShadow: "0 32px 80px rgba(0,0,0,0.18)", textAlign: "center" }}>
        <div style={{ fontSize: 40, marginBottom: 8 }}>💑</div>
        <div style={{ fontSize: 28, fontWeight: 800, color: "#B5451B", marginBottom: 4 }}>विवाह</div>
        <div style={{ fontSize: 18, fontWeight: 700, color: "#1A0F0A", marginBottom: 8 }}>
          Welcome, {profile?.name?.split(" ")[0] || "User"}! 👋
        </div>
        <div style={{ fontSize: 13, color: "#8A7067", marginBottom: 24, lineHeight: 1.6 }}>
          You are logged in and your profile is saved in Firebase!
        </div>

        {/* Profile summary card */}
        <div style={{ background: "#FFF5F0", borderRadius: 16, padding: 16, marginBottom: 20, border: "1px solid #F5DDD4", textAlign: "left" }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: "#1A0F0A", marginBottom: 10 }}>My Profile</div>
          {[
            ["Name",       profile?.name],
            ["Religion",   profile?.religion],
            ["Profession", profile?.profession],
            ["City",       profile?.city],
            ["Education",  profile?.education],
          ].map(([k, v]) => v && (
            <div key={k} style={{ display: "flex", justifyContent: "space-between", padding: "5px 0", borderBottom: "1px solid #F5EDE8", fontSize: 13 }}>
              <span style={{ color: "#8A7067" }}>{k}</span>
              <span style={{ color: "#1A0F0A", fontWeight: 600 }}>{v}</span>
            </div>
          ))}
        </div>

        <div style={{ fontSize: 13, color: "#8A7067", marginBottom: 20, background: "#FFF5F0", borderRadius: 12, padding: "10px 14px", lineHeight: 1.6 }}>
          🔧 Connect your MatrimonyApp component here to show the full home screen with matches!
        </div>

        <button onClick={onSignOut} style={{ width: "100%", background: "none", border: "1px solid #B5451B", color: "#B5451B", borderRadius: 14, padding: "12px", fontSize: 14, fontWeight: 600, cursor: "pointer", fontFamily: "inherit" }}>
          Sign Out
        </button>
      </div>
    </div>
  );
}

// ── Root App ──────────────────────────────────────────────────────────────────
export default function App() {
  const { user, profile, loading } = useAuth();
  const [forceOnboarding, setForceOnboarding] = useState(false);

  const handleSignOut = async () => {
    await signOut(auth);
  };

  // 1. Loading
  if (loading) return <LoadingScreen />;

  // 2. Not logged in → Login
  if (!user) {
    return (
      <LoginScreen
        onLogin={(firebaseUser, profileComplete) => {
          if (!profileComplete) setForceOnboarding(true);
        }}
      />
    );
  }

  // 3. Logged in but profile not complete → Onboarding
  if (forceOnboarding || (user && profile && !profile.profileComplete)) {
    return (
      <VivahOnboarding
        uid={user.uid}
        email={user.email}
        onComplete={() => setForceOnboarding(false)}
      />
    );
  }

  // 4. New user with no profile yet → Onboarding
  if (user && !profile) {
    return (
      <VivahOnboarding
        uid={user.uid}
        email={user.email}
        onComplete={() => {}}
      />
    );
  }

  // 5. Fully logged in with profile → Main App
  return <MainApp profile={profile} onSignOut={handleSignOut} />;
}