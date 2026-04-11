import { useState } from "react";

// ── Constants ────────────────────────────────────────────────────────────────
const RELIGIONS = ["Hindu", "Muslim", "Christian", "Sikh", "Jain", "Buddhist", "Other"];
const CASTES = {
  Hindu: ["Brahmin", "Kshatriya", "Vaishya", "Shudra", "SC/ST", "Other"],
  Muslim: ["Sunni", "Shia", "Other"],
  Christian: ["Catholic", "Protestant", "Other"],
  Sikh: ["Jat", "Khatri", "Other"],
  Jain: ["Digambar", "Shwetambar", "Other"],
  Buddhist: ["Other"],
  Other: ["Other"],
};
const EDUCATION = ["High School", "Diploma", "B.A / B.Sc / B.Com", "B.Tech / B.E", "M.Tech / M.E", "MBA", "MBBS / MD", "CA / CS", "Ph.D", "Other"];
const PROFESSIONS = ["Software Engineer", "Doctor", "Engineer", "Teacher", "Business", "Lawyer", "CA / Accountant", "Government Job", "Architect", "Self Employed", "Other"];
const INCOME = ["Below ₹2L", "₹2L – ₹5L", "₹5L – ₹10L", "₹10L – ₹20L", "₹20L – ₹50L", "Above ₹50L", "Prefer not to say"];
const STATES = ["Andhra Pradesh","Karnataka","Kerala","Tamil Nadu","Telangana","Maharashtra","Gujarat","Rajasthan","Punjab","Delhi","Uttar Pradesh","West Bengal","Other"];
const STARS = ["Ashwini","Bharani","Krittika","Rohini","Mrigashira","Ardra","Punarvasu","Pushya","Ashlesha","Magha","Purva Phalguni","Uttara Phalguni","Hasta","Chitra","Swati","Vishakha","Anuradha","Jyeshtha","Mula","Purva Ashadha","Uttara Ashadha","Shravana","Dhanishta","Shatabhisha","Purva Bhadrapada","Uttara Bhadrapada","Revati"];
const RASHIS = ["Mesha","Vrishabha","Mithuna","Karka","Simha","Kanya","Tula","Vrishchika","Dhanu","Makara","Kumbha","Meena"];
const GOTHRAS = ["Kashyapa","Bharadwaja","Vishwamitra","Gautama","Jamadagni","Vasistha","Atri","Agastya","Other"];

const STEPS = [
  { id: "welcome",    label: "Welcome"     },
  { id: "phone",      label: "Phone"       },
  { id: "otp",        label: "OTP"         },
  { id: "basic",      label: "Basic Info"  },
  { id: "appearance", label: "Appearance"  },
  { id: "education",  label: "Education"   },
  { id: "religion",   label: "Religion"    },
  { id: "family",     label: "Family"      },
  { id: "horoscope",  label: "Horoscope"   },
  { id: "partner",    label: "Partner Pref"},
  { id: "photo",      label: "Photo"       },
  { id: "done",       label: "Done"        },
];

// ── Helpers ──────────────────────────────────────────────────────────────────
function Field({ label, children, required }) {
  return (
    <div style={{ marginBottom: 14 }}>
      <label style={{ fontSize: 12, fontWeight: 600, color: "#8A7067", display: "block", marginBottom: 5, letterSpacing: 0.3 }}>
        {label}{required && <span style={{ color: "#B5451B" }}> *</span>}
      </label>
      {children}
    </div>
  );
}

function Input({ value, onChange, placeholder, type = "text", maxLength }) {
  return (
    <input
      type={type}
      value={value}
      onChange={e => onChange(e.target.value)}
      placeholder={placeholder}
      maxLength={maxLength}
      style={iStyle}
    />
  );
}

function Select({ value, onChange, options, placeholder }) {
  return (
    <select value={value} onChange={e => onChange(e.target.value)} style={iStyle}>
      <option value="">{placeholder || "Select..."}</option>
      {options.map(o => <option key={o} value={o}>{o}</option>)}
    </select>
  );
}

function ChipGroup({ options, value, onChange, multi = false }) {
  const selected = Array.isArray(value) ? value : value ? [value] : [];
  const toggle = (opt) => {
    if (multi) {
      onChange(selected.includes(opt) ? selected.filter(x => x !== opt) : [...selected, opt]);
    } else {
      onChange(opt === value ? "" : opt);
    }
  };
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 7 }}>
      {options.map(o => {
        const active = selected.includes(o);
        return (
          <button key={o} onClick={() => toggle(o)} style={{
            padding: "6px 14px", borderRadius: 20, fontSize: 12, cursor: "pointer", fontFamily: "inherit",
            background: active ? "#B5451B" : "#FFF5F0",
            color: active ? "#fff" : "#B5451B",
            border: `1px solid ${active ? "#B5451B" : "#F5DDD4"}`,
            fontWeight: active ? 600 : 400,
            transition: "all 0.15s",
          }}>{o}</button>
        );
      })}
    </div>
  );
}

function NextBtn({ onClick, label = "Continue →", disabled }) {
  return (
    <button onClick={onClick} disabled={disabled} style={{
      width: "100%", background: disabled ? "#D0B5AC" : "#B5451B",
      color: "#fff", border: "none", borderRadius: 16, padding: "14px",
      fontSize: 15, fontWeight: 700, cursor: disabled ? "not-allowed" : "pointer",
      fontFamily: "inherit", marginTop: 8, transition: "background 0.2s",
    }}>{label}</button>
  );
}

function BackBtn({ onClick }) {
  return (
    <button onClick={onClick} style={{
      background: "none", border: "none", color: "#B5451B", fontSize: 13,
      fontWeight: 600, cursor: "pointer", fontFamily: "inherit", padding: "8px 0", marginBottom: 4,
    }}>← Back</button>
  );
}

function ProgressBar({ current, total }) {
  return (
    <div style={{ marginBottom: 20 }}>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: "#BBA99A", marginBottom: 6 }}>
        <span>Step {current} of {total}</span>
        <span>{Math.round((current / total) * 100)}% complete</span>
      </div>
      <div style={{ height: 4, background: "#F5DDD4", borderRadius: 2 }}>
        <div style={{ height: 4, background: "#B5451B", borderRadius: 2, width: `${(current / total) * 100}%`, transition: "width 0.4s ease" }} />
      </div>
    </div>
  );
}

function StepTitle({ icon, title, sub }) {
  return (
    <div style={{ marginBottom: 20 }}>
      <div style={{ fontSize: 28, marginBottom: 6 }}>{icon}</div>
      <div style={{ fontSize: 20, fontWeight: 700, color: "#1A0F0A", marginBottom: 4 }}>{title}</div>
      {sub && <div style={{ fontSize: 13, color: "#8A7067", lineHeight: 1.5 }}>{sub}</div>}
    </div>
  );
}

// ── Screens ──────────────────────────────────────────────────────────────────
function WelcomeScreen({ onNext }) {
  return (
    <div style={{ textAlign: "center", padding: "20px 0" }}>
      <div style={{ fontSize: 52, marginBottom: 12 }}>💑</div>
      <div style={{ fontSize: 32, fontWeight: 800, color: "#B5451B", letterSpacing: 1, marginBottom: 4 }}>विवाह</div>
      <div style={{ fontSize: 13, color: "#BBA99A", letterSpacing: 3, textTransform: "uppercase", marginBottom: 28 }}>Vivah</div>
      <div style={{ fontSize: 22, fontWeight: 700, color: "#1A0F0A", marginBottom: 10 }}>Find Your Soulmate</div>
      <div style={{ fontSize: 14, color: "#8A7067", lineHeight: 1.7, marginBottom: 32 }}>
        Join thousands of families who found their perfect match through Vivah — a trusted matrimony platform built on values, culture, and compatibility.
      </div>
      <div style={{ display: "flex", gap: 10, justifyContent: "center", marginBottom: 32, flexWrap: "wrap" }}>
        {[["12K+", "Profiles"], ["95%", "Success Rate"], ["4.9★", "Rating"]].map(([v, l]) => (
          <div key={l} style={{ background: "#FFF5F0", borderRadius: 14, padding: "12px 18px", border: "1px solid #F5DDD4", minWidth: 80 }}>
            <div style={{ fontSize: 18, fontWeight: 800, color: "#B5451B" }}>{v}</div>
            <div style={{ fontSize: 11, color: "#8A7067" }}>{l}</div>
          </div>
        ))}
      </div>
      <NextBtn onClick={onNext} label="Get Started →" />
      <div style={{ fontSize: 12, color: "#BBA99A", marginTop: 12 }}>Already have an account? <span style={{ color: "#B5451B", fontWeight: 600, cursor: "pointer" }}>Sign In</span></div>
    </div>
  );
}

function PhoneScreen({ data, setData, onNext }) {
  return (
    <div>
      <StepTitle icon="📱" title="Enter your phone number" sub="We'll send you a one-time password to verify your number." />
      <Field label="Mobile Number" required>
        <div style={{ display: "flex", gap: 8 }}>
          <div style={{ ...iStyle, width: 70, flexShrink: 0, textAlign: "center" }}>+91</div>
          <input type="tel" value={data.phone} onChange={e => setData({ ...data, phone: e.target.value.replace(/\D/g, "").slice(0, 10) })}
            placeholder="9876543210" style={{ ...iStyle, flex: 1 }} maxLength={10} />
        </div>
      </Field>
      <div style={{ fontSize: 12, color: "#8A7067", marginBottom: 16, lineHeight: 1.5 }}>
        By continuing, you agree to our Terms of Service and Privacy Policy.
      </div>
      <NextBtn onClick={onNext} label="Send OTP →" disabled={data.phone.length !== 10} />
    </div>
  );
}

function OTPScreen({ data, setData, onNext, onBack }) {
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const handleOtp = (val, idx) => {
    const newOtp = [...otp];
    newOtp[idx] = val.slice(-1);
    setOtp(newOtp);
    if (val && idx < 5) document.getElementById(`otp-${idx + 1}`)?.focus();
  };
  const otpComplete = otp.every(d => d !== "");
  return (
    <div>
      <BackBtn onClick={onBack} />
      <StepTitle icon="🔐" title="Verify your number" sub={`Enter the 6-digit OTP sent to +91 ${data.phone}`} />
      <div style={{ display: "flex", gap: 10, justifyContent: "center", marginBottom: 20 }}>
        {otp.map((d, i) => (
          <input key={i} id={`otp-${i}`} type="tel" maxLength={1} value={d}
            onChange={e => handleOtp(e.target.value, i)}
            onKeyDown={e => { if (e.key === "Backspace" && !otp[i] && i > 0) document.getElementById(`otp-${i - 1}`)?.focus(); }}
            style={{ width: 44, height: 52, textAlign: "center", fontSize: 22, fontWeight: 700,
              border: `2px solid ${d ? "#B5451B" : "#F5DDD4"}`, borderRadius: 12,
              background: d ? "#FFF5F0" : "#fff", outline: "none", fontFamily: "inherit", color: "#1A0F0A" }} />
        ))}
      </div>
      <div style={{ textAlign: "center", fontSize: 12, color: "#8A7067", marginBottom: 20 }}>
        Didn't receive? <span style={{ color: "#B5451B", fontWeight: 600, cursor: "pointer" }}>Resend OTP</span>
      </div>
      <div style={{ background: "#FFF5F0", borderRadius: 12, padding: "10px 14px", fontSize: 12, color: "#B5451B", marginBottom: 16, textAlign: "center" }}>
        Demo: use any 6 digits to continue
      </div>
      <NextBtn onClick={onNext} label="Verify & Continue →" disabled={!otpComplete} />
    </div>
  );
}

function BasicInfoScreen({ data, setData, onNext, onBack }) {
  const ok = data.name && data.dob && data.gender && data.maritalStatus;
  return (
    <div>
      <BackBtn onClick={onBack} />
      <StepTitle icon="👤" title="Basic Information" sub="Tell us about yourself" />
      <Field label="Full Name" required><Input value={data.name} onChange={v => setData({ ...data, name: v })} placeholder="e.g. Priya Sharma" /></Field>
      <Field label="Date of Birth" required><Input type="date" value={data.dob} onChange={v => setData({ ...data, dob: v })} /></Field>
      <Field label="Gender" required><ChipGroup options={["Male", "Female"]} value={data.gender} onChange={v => setData({ ...data, gender: v })} /></Field>
      <Field label="Marital Status" required><ChipGroup options={["Never Married", "Divorced", "Widowed", "Awaiting Divorce"]} value={data.maritalStatus} onChange={v => setData({ ...data, maritalStatus: v })} /></Field>
      <Field label="About Yourself"><textarea value={data.about} onChange={e => setData({ ...data, about: e.target.value })}
        placeholder="Write a few lines about yourself, your interests and what you're looking for..."
        style={{ ...iStyle, height: 90, resize: "none", lineHeight: 1.5 }} /></Field>
      <NextBtn onClick={onNext} disabled={!ok} />
    </div>
  );
}

function AppearanceScreen({ data, setData, onNext, onBack }) {
  return (
    <div>
      <BackBtn onClick={onBack} />
      <StepTitle icon="🪞" title="Appearance & Lifestyle" />
      <Field label="Height">
        <Select value={data.height} onChange={v => setData({ ...data, height: v })}
          options={Array.from({ length: 24 }, (_, i) => { const t = 150 + i; return `${t} cm (${Math.floor(t / 30.48)}' ${Math.round(t % 30.48 / 2.54)}")`; })} />
      </Field>
      <Field label="Body Type"><ChipGroup options={["Slim", "Average", "Athletic", "Heavyset"]} value={data.bodyType} onChange={v => setData({ ...data, bodyType: v })} /></Field>
      <Field label="Complexion"><ChipGroup options={["Fair", "Wheatish", "Dusky", "Dark"]} value={data.complexion} onChange={v => setData({ ...data, complexion: v })} /></Field>
      <Field label="Diet"><ChipGroup options={["Vegetarian", "Non-Vegetarian", "Eggetarian", "Vegan"]} value={data.diet} onChange={v => setData({ ...data, diet: v })} /></Field>
      <Field label="Smoking"><ChipGroup options={["Never", "Occasionally", "Regularly"]} value={data.smoking} onChange={v => setData({ ...data, smoking: v })} /></Field>
      <Field label="Drinking"><ChipGroup options={["Never", "Occasionally", "Socially"]} value={data.drinking} onChange={v => setData({ ...data, drinking: v })} /></Field>
      <NextBtn onClick={onNext} />
    </div>
  );
}

function EducationScreen({ data, setData, onNext, onBack }) {
  return (
    <div>
      <BackBtn onClick={onBack} />
      <StepTitle icon="🎓" title="Education & Career" />
      <Field label="Highest Education" required><Select value={data.education} onChange={v => setData({ ...data, education: v })} options={EDUCATION} /></Field>
      <Field label="College / University"><Input value={data.college} onChange={v => setData({ ...data, college: v })} placeholder="e.g. IIT Bombay, AIIMS Delhi" /></Field>
      <Field label="Profession" required><Select value={data.profession} onChange={v => setData({ ...data, profession: v })} options={PROFESSIONS} /></Field>
      <Field label="Company / Organisation"><Input value={data.company} onChange={v => setData({ ...data, company: v })} placeholder="e.g. Infosys, Apollo Hospital" /></Field>
      <Field label="Annual Income"><Select value={data.income} onChange={v => setData({ ...data, income: v })} options={INCOME} /></Field>
      <Field label="Current City"><Input value={data.city} onChange={v => setData({ ...data, city: v })} placeholder="e.g. Bangalore, Mumbai" /></Field>
      <Field label="State"><Select value={data.state} onChange={v => setData({ ...data, state: v })} options={STATES} /></Field>
      <NextBtn onClick={onNext} disabled={!data.education || !data.profession} />
    </div>
  );
}

function ReligionScreen({ data, setData, onNext, onBack }) {
  const castes = data.religion ? CASTES[data.religion] || [] : [];
  return (
    <div>
      <BackBtn onClick={onBack} />
      <StepTitle icon="🙏" title="Religion & Background" />
      <Field label="Religion" required><ChipGroup options={RELIGIONS} value={data.religion} onChange={v => setData({ ...data, religion: v, caste: "" })} /></Field>
      {data.religion && <Field label="Caste / Community"><Select value={data.caste} onChange={v => setData({ ...data, caste: v })} options={castes} /></Field>}
      <Field label="Sub Caste"><Input value={data.subCaste} onChange={v => setData({ ...data, subCaste: v })} placeholder="Optional" /></Field>
      <Field label="Mother Tongue"><ChipGroup options={["Kannada", "Telugu", "Tamil", "Hindi", "Marathi", "Malayalam", "Gujarati", "Punjabi", "Other"]} value={data.motherTongue} onChange={v => setData({ ...data, motherTongue: v })} /></Field>
      <Field label="Country of Residence"><ChipGroup options={["India", "USA", "UK", "Canada", "Australia", "UAE", "Other"]} value={data.country} onChange={v => setData({ ...data, country: v })} /></Field>
      <NextBtn onClick={onNext} disabled={!data.religion} />
    </div>
  );
}

function FamilyScreen({ data, setData, onNext, onBack }) {
  return (
    <div>
      <BackBtn onClick={onBack} />
      <StepTitle icon="👨‍👩‍👧‍👦" title="Family Details" sub="Help potential matches understand your family background" />
      <Field label="Family Type"><ChipGroup options={["Joint Family", "Nuclear Family"]} value={data.familyType} onChange={v => setData({ ...data, familyType: v })} /></Field>
      <Field label="Family Status"><ChipGroup options={["Middle Class", "Upper Middle Class", "Rich", "Affluent"]} value={data.familyStatus} onChange={v => setData({ ...data, familyStatus: v })} /></Field>
      <Field label="Father's Occupation"><ChipGroup options={["Business", "Service", "Retired", "Passed Away", "Other"]} value={data.fatherOcc} onChange={v => setData({ ...data, fatherOcc: v })} /></Field>
      <Field label="Mother's Occupation"><ChipGroup options={["Homemaker", "Business", "Service", "Retired", "Passed Away", "Other"]} value={data.motherOcc} onChange={v => setData({ ...data, motherOcc: v })} /></Field>
      <Field label="No. of Brothers">
        <ChipGroup options={["0", "1", "2", "3", "4+"]} value={data.brothers} onChange={v => setData({ ...data, brothers: v })} />
      </Field>
      <Field label="No. of Sisters">
        <ChipGroup options={["0", "1", "2", "3", "4+"]} value={data.sisters} onChange={v => setData({ ...data, sisters: v })} />
      </Field>
      <Field label="Family Location"><Input value={data.familyCity} onChange={v => setData({ ...data, familyCity: v })} placeholder="e.g. Mysore, Pune" /></Field>
      <NextBtn onClick={onNext} />
    </div>
  );
}

function HoroscopeScreen({ data, setData, onNext, onBack }) {
  return (
    <div>
      <BackBtn onClick={onBack} />
      <StepTitle icon="⭐" title="Horoscope Details" sub="Many families consider horoscope matching — fill this to get better matches" />
      <Field label="Rashi (Moon Sign)"><Select value={data.rashi} onChange={v => setData({ ...data, rashi: v })} options={RASHIS} /></Field>
      <Field label="Nakshatra (Birth Star)"><Select value={data.nakshatra} onChange={v => setData({ ...data, nakshatra: v })} options={STARS} /></Field>
      <Field label="Gothra"><Select value={data.gothra} onChange={v => setData({ ...data, gothra: v })} options={GOTHRAS} /></Field>
      <Field label="Manglik Status"><ChipGroup options={["Not Manglik", "Manglik", "Anshik Manglik", "Don't Know"]} value={data.manglik} onChange={v => setData({ ...data, manglik: v })} /></Field>
      <Field label="Birth Time"><Input type="time" value={data.birthTime} onChange={v => setData({ ...data, birthTime: v })} /></Field>
      <Field label="Birth Place"><Input value={data.birthPlace} onChange={v => setData({ ...data, birthPlace: v })} placeholder="e.g. Bangalore, Karnataka" /></Field>
      <div style={{ background: "#FFF5F0", borderRadius: 12, padding: "10px 14px", fontSize: 12, color: "#B5451B", marginBottom: 12 }}>
        You can skip this step and fill it later from your profile settings.
      </div>
      <NextBtn onClick={onNext} label="Continue →" />
    </div>
  );
}

function PartnerPrefScreen({ data, setData, onNext, onBack }) {
  return (
    <div>
      <BackBtn onClick={onBack} />
      <StepTitle icon="💝" title="Partner Preferences" sub="Tell us what you're looking for in your life partner" />
      <Field label="Age Range">
        <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
          <Input type="number" value={data.prefAgeMin} onChange={v => setData({ ...data, prefAgeMin: v })} placeholder="Min" />
          <span style={{ color: "#8A7067", fontSize: 13 }}>to</span>
          <Input type="number" value={data.prefAgeMax} onChange={v => setData({ ...data, prefAgeMax: v })} placeholder="Max" />
        </div>
      </Field>
      <Field label="Height Range">
        <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
          <Select value={data.prefHeightMin} onChange={v => setData({ ...data, prefHeightMin: v })}
            options={["150 cm", "155 cm", "160 cm", "165 cm", "170 cm", "175 cm", "180 cm"]} placeholder="Min height" />
          <span style={{ color: "#8A7067", fontSize: 13 }}>to</span>
          <Select value={data.prefHeightMax} onChange={v => setData({ ...data, prefHeightMax: v })}
            options={["155 cm", "160 cm", "165 cm", "170 cm", "175 cm", "180 cm", "185 cm", "190 cm"]} placeholder="Max height" />
        </div>
      </Field>
      <Field label="Preferred Religion"><ChipGroup options={RELIGIONS} value={data.prefReligion} onChange={v => setData({ ...data, prefReligion: v })} multi /></Field>
      <Field label="Preferred Education"><ChipGroup options={["Any", "Graduate", "Post Graduate", "Doctorate"]} value={data.prefEducation} onChange={v => setData({ ...data, prefEducation: v })} multi /></Field>
      <Field label="Preferred Location"><ChipGroup options={["Same City", "Same State", "Anywhere in India", "Open to NRI"]} value={data.prefLocation} onChange={v => setData({ ...data, prefLocation: v })} multi /></Field>
      <Field label="Marital Status OK With"><ChipGroup options={["Never Married", "Divorced", "Widowed"]} value={data.prefMarital} onChange={v => setData({ ...data, prefMarital: v })} multi /></Field>
      <Field label="Manglik Preference"><ChipGroup options={["Doesn't Matter", "Non-Manglik Only", "Manglik Only"]} value={data.prefManglik} onChange={v => setData({ ...data, prefManglik: v })} /></Field>
      <NextBtn onClick={onNext} />
    </div>
  );
}

function PhotoScreen({ data, setData, onNext, onBack }) {
  const [dragging, setDragging] = useState(false);
  return (
    <div>
      <BackBtn onClick={onBack} />
      <StepTitle icon="📸" title="Add your photo" sub="Profiles with photos get 10x more responses" />
      <div onDragOver={e => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={e => { e.preventDefault(); setDragging(false); }}
        style={{
          border: `2px dashed ${dragging ? "#B5451B" : "#F5DDD4"}`,
          borderRadius: 20, padding: "40px 20px", textAlign: "center",
          background: dragging ? "#FFF5F0" : "#FDFAF6", marginBottom: 16, cursor: "pointer",
          transition: "all 0.2s",
        }}>
        <div style={{ fontSize: 40, marginBottom: 10 }}>🖼️</div>
        <div style={{ fontSize: 14, fontWeight: 600, color: "#1A0F0A", marginBottom: 4 }}>Drag & drop your photo here</div>
        <div style={{ fontSize: 12, color: "#8A7067", marginBottom: 12 }}>or</div>
        <button style={{ background: "#B5451B", color: "#fff", border: "none", borderRadius: 12, padding: "9px 20px", fontSize: 13, fontWeight: 600, cursor: "pointer", fontFamily: "inherit" }}>
          Choose from Gallery
        </button>
      </div>
      <div style={{ background: "#FFF5F0", borderRadius: 12, padding: "10px 14px", fontSize: 12, color: "#8A7067", marginBottom: 16, lineHeight: 1.6 }}>
        📌 Tips: Use a clear, recent photo of your face. Avoid group photos. Smiling photos get more responses!
      </div>
      <NextBtn onClick={onNext} label="Continue →" />
      <button onClick={onNext} style={{ width: "100%", background: "none", border: "none", color: "#8A7067", fontSize: 13, cursor: "pointer", fontFamily: "inherit", marginTop: 8, padding: "8px" }}>
        Skip for now
      </button>
    </div>
  );
}

function DoneScreen({ data }) {
  return (
    <div style={{ textAlign: "center", padding: "20px 0" }}>
      <div style={{ width: 80, height: 80, borderRadius: "50%", background: "linear-gradient(135deg, #B5451B, #E8A598)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px", fontSize: 36 }}>🎉</div>
      <div style={{ fontSize: 22, fontWeight: 800, color: "#1A0F0A", marginBottom: 8 }}>Welcome to Vivah!</div>
      <div style={{ fontSize: 14, color: "#8A7067", lineHeight: 1.7, marginBottom: 28 }}>
        Your profile has been created successfully, {data.name?.split(" ")[0] || "friend"}! We're finding the best matches for you right now.
      </div>
      <div style={{ background: "#FFF5F0", borderRadius: 16, padding: 16, marginBottom: 20, border: "1px solid #F5DDD4" }}>
        <div style={{ fontSize: 13, fontWeight: 700, color: "#1A0F0A", marginBottom: 12 }}>Your profile summary</div>
        {[
          ["Name", data.name],
          ["Religion", data.religion],
          ["Profession", data.profession],
          ["Location", data.city],
          ["Horoscope", data.rashi ? `${data.rashi} • ${data.nakshatra || "—"}` : "Not filled"],
        ].map(([k, v]) => v && (
          <div key={k} style={{ display: "flex", justifyContent: "space-between", padding: "6px 0", borderBottom: "1px solid #F5EDE8", fontSize: 13 }}>
            <span style={{ color: "#8A7067" }}>{k}</span>
            <span style={{ color: "#1A0F0A", fontWeight: 600 }}>{v}</span>
          </div>
        ))}
      </div>
      <button style={{ width: "100%", background: "#B5451B", color: "#fff", border: "none", borderRadius: 16, padding: "14px", fontSize: 15, fontWeight: 700, cursor: "pointer", fontFamily: "inherit" }}>
        View My Matches →
      </button>
    </div>
  );
}

// ── Main App ──────────────────────────────────────────────────────────────────
export default function VivahOnboarding() {
  const [step, setStep] = useState(0);
  const [formData, setFormData] = useState({
    phone: "", name: "", dob: "", gender: "", maritalStatus: "", about: "",
    height: "", bodyType: "", complexion: "", diet: "", smoking: "", drinking: "",
    education: "", college: "", profession: "", company: "", income: "", city: "", state: "",
    religion: "", caste: "", subCaste: "", motherTongue: "", country: "",
    familyType: "", familyStatus: "", fatherOcc: "", motherOcc: "", brothers: "", sisters: "", familyCity: "",
    rashi: "", nakshatra: "", gothra: "", manglik: "", birthTime: "", birthPlace: "",
    prefAgeMin: "", prefAgeMax: "", prefHeightMin: "", prefHeightMax: "",
    prefReligion: [], prefEducation: [], prefLocation: [], prefMarital: [], prefManglik: "",
  });

  const next = () => setStep(s => Math.min(s + 1, STEPS.length - 1));
  const back = () => setStep(s => Math.max(s - 1, 0));
  const totalSteps = STEPS.length - 2; // exclude welcome and done

  const screens = [
    <WelcomeScreen onNext={next} />,
    <PhoneScreen data={formData} setData={setFormData} onNext={next} />,
    <OTPScreen data={formData} setData={setFormData} onNext={next} onBack={back} />,
    <BasicInfoScreen data={formData} setData={setFormData} onNext={next} onBack={back} />,
    <AppearanceScreen data={formData} setData={setFormData} onNext={next} onBack={back} />,
    <EducationScreen data={formData} setData={setFormData} onNext={next} onBack={back} />,
    <ReligionScreen data={formData} setData={setFormData} onNext={next} onBack={back} />,
    <FamilyScreen data={formData} setData={setFormData} onNext={next} onBack={back} />,
    <HoroscopeScreen data={formData} setData={setFormData} onNext={next} onBack={back} />,
    <PartnerPrefScreen data={formData} setData={setFormData} onNext={next} onBack={back} />,
    <PhotoScreen data={formData} setData={setFormData} onNext={next} onBack={back} />,
    <DoneScreen data={formData} />,
  ];

  const showProgress = step > 0 && step < STEPS.length - 1;

  return (
    <div style={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "100vh", background: "#F0EBE3", fontFamily: "'Palatino Linotype', 'Book Antiqua', Palatino, serif" }}>
      <div style={{ width: 390, minHeight: 844, background: "#FDFAF6", borderRadius: 44, overflow: "hidden", display: "flex", flexDirection: "column", boxShadow: "0 32px 80px rgba(0,0,0,0.18)" }}>
        {/* Header */}
        <div style={{ padding: "52px 24px 0" }}>
          {showProgress && <ProgressBar current={step} total={totalSteps} />}
        </div>
        {/* Content */}
        <div style={{ flex: 1, overflowY: "auto", padding: "16px 24px 32px" }}>
          {screens[step]}
        </div>
      </div>
    </div>
  );
}

// ── Shared input style ────────────────────────────────────────────────────────
const iStyle = {
  width: "100%", background: "#FFF5F0", border: "1px solid #F0E8E2",
  borderRadius: 12, padding: "10px 14px", fontSize: 14, outline: "none",
  fontFamily: "'Palatino Linotype', 'Book Antiqua', Palatino, serif",
  color: "#1A0F0A", boxSizing: "border-box", appearance: "none",
};