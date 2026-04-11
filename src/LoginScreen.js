// src/LoginScreen.js
import { useState, useRef } from "react";
import { auth, db } from "./firebase";
import {
  RecaptchaVerifier,
  signInWithPhoneNumber,
} from "firebase/auth";
import { doc, setDoc, getDoc, serverTimestamp } from "firebase/firestore";

export default function LoginScreen({ onLogin }) {
  const [step, setStep] = useState("phone"); // phone | otp
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [confirm, setConfirm] = useState(null);
  const recaptchaRef = useRef(null);

  // ── Send OTP ──────────────────────────────────────────────
  const sendOTP = async () => {
    setError("");
    if (phone.length !== 10) {
      setError("Please enter a valid 10-digit mobile number.");
      return;
    }
    setLoading(true);
    try {
      if (!window.recaptchaVerifier) {
        window.recaptchaVerifier = new RecaptchaVerifier(
          auth,
          "recaptcha-container",
          { size: "invisible" }
        );
      }
      const fullPhone = `+91${phone}`;
      const result = await signInWithPhoneNumber(
        auth,
        fullPhone,
        window.recaptchaVerifier
      );
      setConfirm(result);
      setStep("otp");
    } catch (err) {
      console.error(err);
      setError("Failed to send OTP. Please check the number and try again.");
      if (window.recaptchaVerifier) {
        window.recaptchaVerifier.clear();
        window.recaptchaVerifier = null;
      }
    }
    setLoading(false);
  };

  // ── Verify OTP ────────────────────────────────────────────
  const verifyOTP = async () => {
    setError("");
    const code = otp.join("");
    if (code.length !== 6) {
      setError("Please enter the full 6-digit OTP.");
      return;
    }
    setLoading(true);
    try {
      const result = await confirm.confirm(code);
      const uid = result.user.uid;

      // Check if user profile already exists
      const userRef = doc(db, "users", uid);
      const userSnap = await getDoc(userRef);

      if (!userSnap.exists()) {
        // New user — create basic profile in Firestore
        await setDoc(userRef, {
          uid,
          phone: `+91${phone}`,
          createdAt: serverTimestamp(),
          profileComplete: false,
        });
        onLogin(result.user, false); // false = needs to complete profile
      } else {
        onLogin(result.user, userSnap.data().profileComplete);
      }
    } catch (err) {
      console.error(err);
      setError("Invalid OTP. Please try again.");
    }
    setLoading(false);
  };

  const handleOtpChange = (val, idx) => {
    const newOtp = [...otp];
    newOtp[idx] = val.replace(/\D/, "").slice(-1);
    setOtp(newOtp);
    if (val && idx < 5) document.getElementById(`otp-${idx + 1}`)?.focus();
  };

  // ── Styles ────────────────────────────────────────────────
  const S = {
    shell: { display: "flex", justifyContent: "center", alignItems: "center", minHeight: "100vh", background: "#F0EBE3", fontFamily: "'Palatino Linotype', Georgia, serif" },
    app: { width: 390, minHeight: 600, background: "#FDFAF6", borderRadius: 44, padding: "52px 28px 40px", boxShadow: "0 32px 80px rgba(0,0,0,0.18)" },
    logo: { textAlign: "center", marginBottom: 32 },
    input: { width: "100%", background: "#FFF5F0", border: "1px solid #F0E8E2", borderRadius: 12, padding: "12px 14px", fontSize: 15, outline: "none", fontFamily: "inherit", color: "#1A0F0A", boxSizing: "border-box" },
    btn: { width: "100%", background: loading ? "#D0B5AC" : "#B5451B", color: "#fff", border: "none", borderRadius: 16, padding: "14px", fontSize: 15, fontWeight: 700, cursor: loading ? "not-allowed" : "pointer", fontFamily: "inherit", marginTop: 16 },
    error: { background: "#FEE2E2", color: "#991B1B", borderRadius: 10, padding: "8px 14px", fontSize: 13, marginTop: 12 },
  };

  return (
    <div style={S.shell}>
      <div style={S.app}>
        {/* Logo */}
        <div style={S.logo}>
          <div style={{ fontSize: 36, fontWeight: 800, color: "#B5451B", letterSpacing: 1 }}>विवाह</div>
          <div style={{ fontSize: 12, color: "#BBA99A", letterSpacing: 3, marginTop: 2 }}>VIVAH</div>
        </div>

        {step === "phone" && (
          <>
            <div style={{ fontSize: 20, fontWeight: 700, color: "#1A0F0A", marginBottom: 6 }}>Enter your mobile number</div>
            <div style={{ fontSize: 13, color: "#8A7067", marginBottom: 20 }}>We'll send a one-time password to verify your number</div>
            <div style={{ display: "flex", gap: 8 }}>
              <div style={{ ...S.input, width: 60, textAlign: "center", flexShrink: 0 }}>+91</div>
              <input
                style={{ ...S.input, flex: 1 }}
                type="tel"
                placeholder="9876543210"
                value={phone}
                maxLength={10}
                onChange={e => setPhone(e.target.value.replace(/\D/, ""))}
                onKeyDown={e => e.key === "Enter" && sendOTP()}
              />
            </div>
            {error && <div style={S.error}>{error}</div>}
            <button style={S.btn} onClick={sendOTP} disabled={loading}>
              {loading ? "Sending OTP..." : "Send OTP →"}
            </button>
            <div id="recaptcha-container" />
            <div style={{ fontSize: 12, color: "#BBA99A", textAlign: "center", marginTop: 16, lineHeight: 1.5 }}>
              By continuing you agree to our Terms of Service and Privacy Policy
            </div>
          </>
        )}

        {step === "otp" && (
          <>
            <div style={{ fontSize: 20, fontWeight: 700, color: "#1A0F0A", marginBottom: 6 }}>Verify your number</div>
            <div style={{ fontSize: 13, color: "#8A7067", marginBottom: 24 }}>Enter the 6-digit OTP sent to +91 {phone}</div>
            <div style={{ display: "flex", gap: 10, justifyContent: "center", marginBottom: 20 }}>
              {otp.map((d, i) => (
                <input
                  key={i}
                  id={`otp-${i}`}
                  type="tel"
                  maxLength={1}
                  value={d}
                  onChange={e => handleOtpChange(e.target.value, i)}
                  onKeyDown={e => { if (e.key === "Backspace" && !otp[i] && i > 0) document.getElementById(`otp-${i - 1}`)?.focus(); }}
                  style={{ width: 44, height: 52, textAlign: "center", fontSize: 22, fontWeight: 700, border: `2px solid ${d ? "#B5451B" : "#F5DDD4"}`, borderRadius: 12, background: d ? "#FFF5F0" : "#fff", outline: "none", fontFamily: "inherit", color: "#1A0F0A" }}
                />
              ))}
            </div>
            <div style={{ textAlign: "center", fontSize: 13, color: "#8A7067", marginBottom: 8 }}>
              Didn't receive?{" "}
              <span style={{ color: "#B5451B", fontWeight: 600, cursor: "pointer" }} onClick={() => { setStep("phone"); setOtp(["","","","","",""]); }}>
                Resend OTP
              </span>
            </div>
            {error && <div style={S.error}>{error}</div>}
            <button style={S.btn} onClick={verifyOTP} disabled={loading}>
              {loading ? "Verifying..." : "Verify & Continue →"}
            </button>
          </>
        )}
      </div>
    </div>
  );
}