// src/LoginScreen.js
import { useState } from "react";
//import { auth, db } from "./firebase";
import { auth, db } from "./Firebase";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
} from "firebase/auth";
import { doc, setDoc, getDoc, serverTimestamp } from "firebase/firestore";

export default function LoginScreen({ onLogin }) {
  const [mode, setMode] = useState("login"); // login | register | forgot
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const clearMessages = () => { setError(""); setSuccess(""); };

  const handleRegister = async () => {
    clearMessages();
    if (!email || !password || !confirmPassword) { setError("Please fill in all fields."); return; }
    if (!email.includes("@")) { setError("Please enter a valid email address."); return; }
    if (password.length < 6) { setError("Password must be at least 6 characters."); return; }
    if (password !== confirmPassword) { setError("Passwords do not match."); return; }
    setLoading(true);
    try {
      const result = await createUserWithEmailAndPassword(auth, email, password);
      const uid = result.user.uid;
      await setDoc(doc(db, "users", uid), {
        uid, email,
        createdAt: serverTimestamp(),
        profileComplete: false,
      });
      onLogin(result.user, false);
    } catch (err) {
      if (err.code === "auth/email-already-in-use") setError("This email is already registered. Please sign in.");
      else if (err.code === "auth/weak-password") setError("Password is too weak. Use at least 6 characters.");
      else setError("Registration failed. Please try again.");
    }
    setLoading(false);
  };

  const handleLogin = async () => {
    clearMessages();
    if (!email || !password) { setError("Please enter your email and password."); return; }
    setLoading(true);
    try {
      const result = await signInWithEmailAndPassword(auth, email, password);
      const snap = await getDoc(doc(db, "users", result.user.uid));
      const profileComplete = snap.exists() ? snap.data().profileComplete : false;
      onLogin(result.user, profileComplete);
    } catch (err) {
      if (err.code === "auth/user-not-found" || err.code === "auth/invalid-credential") setError("Incorrect email or password. Please try again.");
      else if (err.code === "auth/too-many-requests") setError("Too many attempts. Please try again later.");
      else setError("Login failed. Please try again.");
    }
    setLoading(false);
  };

  const handleForgot = async () => {
    clearMessages();
    if (!email) { setError("Please enter your email address."); return; }
    setLoading(true);
    try {
      await sendPasswordResetEmail(auth, email);
      setSuccess("Password reset email sent! Check your inbox.");
    } catch (err) {
      setError("Failed to send reset email. Try again.");
    }
    setLoading(false);
  };

  const handleSubmit = () => {
    if (mode === "login") handleLogin();
    else if (mode === "register") handleRegister();
    else handleForgot();
  };

  const S = {
    shell: { display: "flex", justifyContent: "center", alignItems: "center", minHeight: "100vh", background: "#F0EBE3", fontFamily: "'Palatino Linotype', Georgia, serif" },
    app: { width: 390, background: "#FDFAF6", borderRadius: 44, padding: "52px 28px 40px", boxShadow: "0 32px 80px rgba(0,0,0,0.18)", minHeight: 600 },
    input: { width: "100%", background: "#FFF5F0", border: "1px solid #F0E8E2", borderRadius: 12, padding: "12px 14px", fontSize: 14, outline: "none", fontFamily: "inherit", color: "#1A0F0A", boxSizing: "border-box", marginBottom: 12 },
    btn: { width: "100%", background: loading ? "#D0B5AC" : "#B5451B", color: "#fff", border: "none", borderRadius: 16, padding: "14px", fontSize: 15, fontWeight: 700, cursor: loading ? "not-allowed" : "pointer", fontFamily: "inherit", marginTop: 4 },
    error: { background: "#FEE2E2", color: "#991B1B", borderRadius: 10, padding: "10px 14px", fontSize: 13, marginBottom: 12, lineHeight: 1.5 },
    success: { background: "#D1FAE5", color: "#065F46", borderRadius: 10, padding: "10px 14px", fontSize: 13, marginBottom: 12, lineHeight: 1.5 },
    link: { color: "#B5451B", fontWeight: 600, cursor: "pointer" },
    label: { fontSize: 12, fontWeight: 600, color: "#8A7067", display: "block", marginBottom: 5, letterSpacing: 0.3 },
    tab: (active) => ({ flex: 1, padding: "10px", fontSize: 13, fontWeight: active ? 700 : 400, background: active ? "#B5451B" : "#FFF5F0", color: active ? "#fff" : "#B5451B", border: "1px solid #F5DDD4", cursor: "pointer", fontFamily: "inherit", transition: "all 0.15s" }),
  };

  return (
    <div style={S.shell}>
      <div style={S.app}>
        <div style={{ textAlign: "center", marginBottom: 28 }}>
          <div style={{ fontSize: 40, marginBottom: 6 }}>💑</div>
          <div style={{ fontSize: 32, fontWeight: 800, color: "#B5451B", letterSpacing: 1 }}>विवाह</div>
          <div style={{ fontSize: 11, color: "#BBA99A", letterSpacing: 3, marginTop: 2 }}>VIVAH</div>
        </div>

        {mode !== "forgot" && (
          <div style={{ display: "flex", borderRadius: 14, overflow: "hidden", marginBottom: 24, border: "1px solid #F5DDD4" }}>
            <button style={S.tab(mode === "login")} onClick={() => { setMode("login"); clearMessages(); }}>Sign In</button>
            <button style={S.tab(mode === "register")} onClick={() => { setMode("register"); clearMessages(); }}>Register</button>
          </div>
        )}

        {mode === "forgot" && (
          <div style={{ marginBottom: 20 }}>
            <button onClick={() => { setMode("login"); clearMessages(); }} style={{ background: "none", border: "none", color: "#B5451B", fontSize: 13, fontWeight: 600, cursor: "pointer", fontFamily: "inherit", padding: 0 }}>← Back to Sign In</button>
            <div style={{ fontSize: 18, fontWeight: 700, color: "#1A0F0A", marginTop: 8 }}>Reset Password</div>
            <div style={{ fontSize: 13, color: "#8A7067", marginTop: 4 }}>We'll send a password reset link to your email</div>
          </div>
        )}

        {error && <div style={S.error}>⚠ {error}</div>}
        {success && <div style={S.success}>✓ {success}</div>}

        <div>
          <label style={S.label}>Email Address</label>
          <input style={S.input} type="email" placeholder="yourname@gmail.com" value={email}
            onChange={e => setEmail(e.target.value)} onKeyDown={e => e.key === "Enter" && handleSubmit()} />
        </div>

        {mode !== "forgot" && (
          <div>
            <label style={S.label}>Password</label>
            <div style={{ position: "relative" }}>
              <input style={{ ...S.input, paddingRight: 44 }}
                type={showPassword ? "text" : "password"}
                placeholder={mode === "register" ? "Minimum 6 characters" : "Enter your password"}
                value={password} onChange={e => setPassword(e.target.value)}
                onKeyDown={e => e.key === "Enter" && handleSubmit()} />
              <button onClick={() => setShowPassword(s => !s)} style={{ position: "absolute", right: 12, top: 11, background: "none", border: "none", cursor: "pointer", fontSize: 16, color: "#8A7067" }}>
                {showPassword ? "🙈" : "👁"}
              </button>
            </div>
          </div>
        )}

        {mode === "register" && (
          <div>
            <label style={S.label}>Confirm Password</label>
            <input style={S.input} type={showPassword ? "text" : "password"}
              placeholder="Re-enter your password" value={confirmPassword}
              onChange={e => setConfirmPassword(e.target.value)}
              onKeyDown={e => e.key === "Enter" && handleSubmit()} />
          </div>
        )}

        {mode === "login" && (
          <div style={{ textAlign: "right", marginBottom: 8, marginTop: -4 }}>
            <span style={{ ...S.link, fontSize: 12 }} onClick={() => { setMode("forgot"); clearMessages(); }}>Forgot password?</span>
          </div>
        )}

        <button style={S.btn} onClick={handleSubmit} disabled={loading}>
          {loading ? "Please wait..." : mode === "login" ? "Sign In →" : mode === "register" ? "Create Account →" : "Send Reset Link →"}
        </button>

        <div style={{ textAlign: "center", fontSize: 12, color: "#8A7067", marginTop: 20, lineHeight: 1.6 }}>
          {mode === "login" && <>Don't have an account? <span style={S.link} onClick={() => { setMode("register"); clearMessages(); }}>Register here</span></>}
          {mode === "register" && <>Already have an account? <span style={S.link} onClick={() => { setMode("login"); clearMessages(); }}>Sign in</span></>}
        </div>

        <div style={{ textAlign: "center", fontSize: 11, color: "#BBA99A", marginTop: 16, lineHeight: 1.5 }}>
          By continuing you agree to our Terms of Service and Privacy Policy
        </div>
      </div>
    </div>
  );
}