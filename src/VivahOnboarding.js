// src/VivahOnboarding.js
import { useState } from "react";
//import { db } from "./firebase";
import { auth, db } from "./firebase";
import { doc, setDoc, serverTimestamp } from "firebase/firestore";

// ── Constants ────────────────────────────────────────────────────────────────
const RELIGIONS = ["Hindu", "Muslim", "Christian", "Sikh", "Jain", "Buddhist", "Other"];
const CASTES = {
  Hindu: ["Brahmin", "Kshatriya", "Vaishya", "Shudra", "SC/ST", "Other"],
  Muslim: ["Sunni", "Shia", "Other"],
  Christian: ["Catholic", "Protestant", "Other"],
  Sikh: ["Jat", "Khatri", "Other"],
  Jain: ["Digambar", "Shwetambar", "Other"],
  Buddhist: ["Other"], Other: ["Other"],
};
const EDUCATION = ["High School", "Diploma", "B.A / B.Sc / B.Com", "B.Tech / B.E", "M.Tech / M.E", "MBA", "MBBS / MD", "CA / CS", "Ph.D", "Other"];
const PROFESSIONS = ["Software Engineer", "Doctor", "Engineer", "Teacher", "Business", "Lawyer", "CA / Accountant", "Government Job", "Architect", "Self Employed", "Other"];
const INCOME = ["Below ₹2L", "₹2L–₹5L", "₹5L–₹10L", "₹10L–₹20L", "₹20L–₹50L", "Above ₹50L", "Prefer not to say"];
const STATES = ["Andhra Pradesh", "Karnataka", "Kerala", "Tamil Nadu", "Telangana", "Maharashtra", "Gujarat", "Rajasthan", "Punjab", "Delhi", "Uttar Pradesh", "West Bengal", "Other"];
const RASHIS = ["Mesha", "Vrishabha", "Mithuna", "Karka", "Simha", "Kanya", "Tula", "Vrishchika", "Dhanu", "Makara", "Kumbha", "Meena"];
const STARS = ["Ashwini", "Bharani", "Krittika", "Rohini", "Mrigashira", "Ardra", "Punarvasu", "Pushya", "Ashlesha", "Magha", "Purva Phalguni", "Uttara Phalguni", "Hasta", "Chitra", "Swati", "Vishakha", "Anuradha", "Jyeshtha", "Mula", "Purva Ashadha", "Uttara Ashadha", "Shravana", "Dhanishta", "Shatabhisha", "Purva Bhadrapada", "Uttara Bhadrapada", "Revati"];
const GOTHRAS = ["Kashyapa", "Bharadwaja", "Vishwamitra", "Gautama", "Jamadagni", "Vasistha", "Atri", "Agastya", "Other"];

// ── Shared Components ────────────────────────────────────────────────────────
const iStyle = { width: "100%", background: "#FFF5F0", border: "1px solid #F0E8E2", borderRadius: 12, padding: "11px 14px", fontSize: 14, outline: "none", fontFamily: "inherit", color: "#1A0F0A", boxSizing: "border-box" };

function Field({ label, required, children }) {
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
  return <input type={type} value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} maxLength={maxLength} style={iStyle} />;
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
    if (multi) onChange(selected.includes(opt) ? selected.filter(x => x !== opt) : [...selected, opt]);
    else onChange(opt === value ? "" : opt);
  };
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 7 }}>
      {options.map(o => {
        const active = selected.includes(o);
        return (
          <button key={o} onClick={() => toggle(o)} style={{ padding: "6px 14px", borderRadius: 20, fontSize: 12, cursor: "pointer", fontFamily: "inherit", background: active ? "#B5451B" : "#FFF5F0", color: active ? "#fff" : "#B5451B", border: `1px solid ${active ? "#B5451B" : "#F5DDD4"}`, fontWeight: active ? 600 : 400, transition: "all 0.15s" }}>
            {o}
          </button>
        );
      })}
    </div>
  );
}

function NextBtn({ onClick, label = "Continue →", disabled, loading }) {
  return (
    <button onClick={onClick} disabled={disabled || loading} style={{ width: "100%", background: (disabled || loading) ? "#D0B5AC" : "#B5451B", color: "#fff", border: "none", borderRadius: 16, padding: "14px", fontSize: 15, fontWeight: 700, cursor: (disabled || loading) ? "not-allowed" : "pointer", fontFamily: "inherit", marginTop: 8 }}>
      {loading ? "Saving..." : label}
    </button>
  );
}

function BackBtn({ onClick }) {
  return <button onClick={onClick} style={{ background: "none", border: "none", color: "#B5451B", fontSize: 13, fontWeight: 600, cursor: "pointer", fontFamily: "inherit", padding: "8px 0", marginBottom: 4 }}>← Back</button>;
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

// ── Step Screens ─────────────────────────────────────────────────────────────
function BasicInfo({ data, setData, onNext, onBack }) {
  const ok = data.name && data.dob && data.gender && data.maritalStatus;
  return (
    <div>
      <BackBtn onClick={onBack} />
      <StepTitle icon="👤" title="Basic Information" sub="Tell us about yourself" />
      <Field label="Full Name" required><Input value={data.name} onChange={v => setData({ ...data, name: v })} placeholder="e.g. Priya Sharma" /></Field>
      <Field label="Date of Birth" required><Input type="date" value={data.dob} onChange={v => setData({ ...data, dob: v })} /></Field>
      <Field label="Gender" required><ChipGroup options={["Male", "Female"]} value={data.gender} onChange={v => setData({ ...data, gender: v })} /></Field>
      <Field label="Marital Status" required><ChipGroup options={["Never Married", "Divorced", "Widowed", "Awaiting Divorce"]} value={data.maritalStatus} onChange={v => setData({ ...data, maritalStatus: v })} /></Field>
      <Field label="About Yourself">
        <textarea value={data.about} onChange={e => setData({ ...data, about: e.target.value })} placeholder="Write a few lines about yourself..." style={{ ...iStyle, height: 90, resize: "none", lineHeight: 1.5 }} />
      </Field>
      <NextBtn onClick={onNext} disabled={!ok} />
    </div>
  );
}

function AppearanceInfo({ data, setData, onNext, onBack }) {
  return (
    <div>
      <BackBtn onClick={onBack} />
      <StepTitle icon="🪞" title="Appearance & Lifestyle" />
      <Field label="Height"><Select value={data.height} onChange={v => setData({ ...data, height: v })} options={Array.from({ length: 24 }, (_, i) => { const t = 150 + i; return `${t} cm`; })} /></Field>
      <Field label="Body Type"><ChipGroup options={["Slim", "Average", "Athletic", "Heavyset"]} value={data.bodyType} onChange={v => setData({ ...data, bodyType: v })} /></Field>
      <Field label="Complexion"><ChipGroup options={["Fair", "Wheatish", "Dusky", "Dark"]} value={data.complexion} onChange={v => setData({ ...data, complexion: v })} /></Field>
      <Field label="Diet"><ChipGroup options={["Vegetarian", "Non-Vegetarian", "Eggetarian", "Vegan"]} value={data.diet} onChange={v => setData({ ...data, diet: v })} /></Field>
      <Field label="Smoking"><ChipGroup options={["Never", "Occasionally", "Regularly"]} value={data.smoking} onChange={v => setData({ ...data, smoking: v })} /></Field>
      <Field label="Drinking"><ChipGroup options={["Never", "Occasionally", "Socially"]} value={data.drinking} onChange={v => setData({ ...data, drinking: v })} /></Field>
      <NextBtn onClick={onNext} />
    </div>
  );
}

function EducationInfo({ data, setData, onNext, onBack }) {
  return (
    <div>
      <BackBtn onClick={onBack} />
      <StepTitle icon="🎓" title="Education & Career" />
      <Field label="Highest Education" required><Select value={data.education} onChange={v => setData({ ...data, education: v })} options={EDUCATION} /></Field>
      <Field label="College / University"><Input value={data.college} onChange={v => setData({ ...data, college: v })} placeholder="e.g. IIT Bombay" /></Field>
      <Field label="Profession" required><Select value={data.profession} onChange={v => setData({ ...data, profession: v })} options={PROFESSIONS} /></Field>
      <Field label="Company / Organisation"><Input value={data.company} onChange={v => setData({ ...data, company: v })} placeholder="e.g. Infosys" /></Field>
      <Field label="Annual Income"><Select value={data.income} onChange={v => setData({ ...data, income: v })} options={INCOME} /></Field>
      <Field label="Current City"><Input value={data.city} onChange={v => setData({ ...data, city: v })} placeholder="e.g. Bangalore" /></Field>
      <Field label="State"><Select value={data.state} onChange={v => setData({ ...data, state: v })} options={STATES} /></Field>
      <NextBtn onClick={onNext} disabled={!data.education || !data.profession} />
    </div>
  );
}

function ReligionInfo({ data, setData, onNext, onBack }) {
  const castes = data.religion ? CASTES[data.religion] || [] : [];
  return (
    <div>
      <BackBtn onClick={onBack} />
      <StepTitle icon="🙏" title="Religion & Background" />
      <Field label="Religion" required><ChipGroup options={RELIGIONS} value={data.religion} onChange={v => setData({ ...data, religion: v, caste: "" })} /></Field>
      {data.religion && <Field label="Caste / Community"><Select value={data.caste} onChange={v => setData({ ...data, caste: v })} options={castes} /></Field>}
      <Field label="Sub Caste"><Input value={data.subCaste} onChange={v => setData({ ...data, subCaste: v })} placeholder="Optional" /></Field>
      <Field label="Mother Tongue"><ChipGroup options={["Kannada", "Telugu", "Tamil", "Hindi", "Marathi", "Malayalam", "Gujarati", "Punjabi", "Other"]} value={data.motherTongue} onChange={v => setData({ ...data, motherTongue: v })} /></Field>
      <Field label="Country"><ChipGroup options={["India", "USA", "UK", "Canada", "Australia", "UAE", "Other"]} value={data.country} onChange={v => setData({ ...data, country: v })} /></Field>
      <NextBtn onClick={onNext} disabled={!data.religion} />
    </div>
  );
}

function FamilyInfo({ data, setData, onNext, onBack }) {
  return (
    <div>
      <BackBtn onClick={onBack} />
      <StepTitle icon="👨‍👩‍👧‍👦" title="Family Details" />
      <Field label="Family Type"><ChipGroup options={["Joint Family", "Nuclear Family"]} value={data.familyType} onChange={v => setData({ ...data, familyType: v })} /></Field>
      <Field label="Family Status"><ChipGroup options={["Middle Class", "Upper Middle Class", "Rich", "Affluent"]} value={data.familyStatus} onChange={v => setData({ ...data, familyStatus: v })} /></Field>
      <Field label="Father's Occupation"><ChipGroup options={["Business", "Service", "Retired", "Passed Away", "Other"]} value={data.fatherOcc} onChange={v => setData({ ...data, fatherOcc: v })} /></Field>
      <Field label="Mother's Occupation"><ChipGroup options={["Homemaker", "Business", "Service", "Retired", "Passed Away", "Other"]} value={data.motherOcc} onChange={v => setData({ ...data, motherOcc: v })} /></Field>
      <Field label="Brothers"><ChipGroup options={["0", "1", "2", "3", "4+"]} value={data.brothers} onChange={v => setData({ ...data, brothers: v })} /></Field>
      <Field label="Sisters"><ChipGroup options={["0", "1", "2", "3", "4+"]} value={data.sisters} onChange={v => setData({ ...data, sisters: v })} /></Field>
      <Field label="Family City"><Input value={data.familyCity} onChange={v => setData({ ...data, familyCity: v })} placeholder="e.g. Mysore" /></Field>
      <NextBtn onClick={onNext} />
    </div>
  );
}

function HoroscopeInfo({ data, setData, onNext, onBack }) {
  return (
    <div>
      <BackBtn onClick={onBack} />
      <StepTitle icon="⭐" title="Horoscope Details" sub="Fill this for better matches — you can skip and fill later" />
      <Field label="Rashi (Moon Sign)"><Select value={data.rashi} onChange={v => setData({ ...data, rashi: v })} options={RASHIS} /></Field>
      <Field label="Nakshatra (Birth Star)"><Select value={data.nakshatra} onChange={v => setData({ ...data, nakshatra: v })} options={STARS} /></Field>
      <Field label="Gothra"><Select value={data.gothra} onChange={v => setData({ ...data, gothra: v })} options={GOTHRAS} /></Field>
      <Field label="Manglik Status"><ChipGroup options={["Not Manglik", "Manglik", "Anshik Manglik", "Don't Know"]} value={data.manglik} onChange={v => setData({ ...data, manglik: v })} /></Field>
      <Field label="Birth Time"><Input type="time" value={data.birthTime} onChange={v => setData({ ...data, birthTime: v })} /></Field>
      <Field label="Birth Place"><Input value={data.birthPlace} onChange={v => setData({ ...data, birthPlace: v })} placeholder="e.g. Bangalore, Karnataka" /></Field>
      <NextBtn onClick={onNext} label="Continue →" />
    </div>
  );
}

function PartnerPref({ data, setData, onNext, onBack }) {
  return (
    <div>
      <BackBtn onClick={onBack} />
      <StepTitle icon="💝" title="Partner Preferences" sub="What are you looking for in a life partner?" />
      <Field label="Age Range">
        <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
          <Input type="number" value={data.prefAgeMin} onChange={v => setData({ ...data, prefAgeMin: v })} placeholder="Min age" />
          <span style={{ color: "#8A7067", fontSize: 13 }}>to</span>
          <Input type="number" value={data.prefAgeMax} onChange={v => setData({ ...data, prefAgeMax: v })} placeholder="Max age" />
        </div>
      </Field>
      <Field label="Preferred Religion"><ChipGroup options={RELIGIONS} value={data.prefReligion} onChange={v => setData({ ...data, prefReligion: v })} multi /></Field>
      <Field label="Preferred Education"><ChipGroup options={["Any", "Graduate", "Post Graduate", "Doctorate"]} value={data.prefEducation} onChange={v => setData({ ...data, prefEducation: v })} multi /></Field>
      <Field label="Preferred Location"><ChipGroup options={["Same City", "Same State", "Anywhere in India", "Open to NRI"]} value={data.prefLocation} onChange={v => setData({ ...data, prefLocation: v })} multi /></Field>
      <Field label="Manglik Preference"><ChipGroup options={["Doesn't Matter", "Non-Manglik Only", "Manglik Only"]} value={data.prefManglik} onChange={v => setData({ ...data, prefManglik: v })} /></Field>
      <NextBtn onClick={onNext} />
    </div>
  );
}

// ── Done Screen ───────────────────────────────────────────────────────────────
function DoneScreen({ data, onFinish }) {
  return (
    <div style={{ textAlign: "center", padding: "20px 0" }}>
      <div style={{ width: 80, height: 80, borderRadius: "50%", background: "linear-gradient(135deg, #B5451B, #E8A598)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px", fontSize: 36 }}>🎉</div>
      <div style={{ fontSize: 22, fontWeight: 800, color: "#1A0F0A", marginBottom: 8 }}>Welcome to Vivah!</div>
      <div style={{ fontSize: 14, color: "#8A7067", lineHeight: 1.7, marginBottom: 24 }}>
        Your profile has been saved successfully, {data.name?.split(" ")[0] || "friend"}! We're finding the best matches for you.
      </div>
      <div style={{ background: "#FFF5F0", borderRadius: 16, padding: 16, marginBottom: 24, border: "1px solid #F5DDD4", textAlign: "left" }}>
        <div style={{ fontSize: 13, fontWeight: 700, color: "#1A0F0A", marginBottom: 10 }}>Your profile summary</div>
        {[["Name", data.name], ["Religion", data.religion], ["Profession", data.profession], ["Location", data.city], ["Horoscope", data.rashi ? `${data.rashi} • ${data.nakshatra || "—"}` : "Not filled"]].map(([k, v]) => v && (
          <div key={k} style={{ display: "flex", justifyContent: "space-between", padding: "6px 0", borderBottom: "1px solid #F5EDE8", fontSize: 13 }}>
            <span style={{ color: "#8A7067" }}>{k}</span>
            <span style={{ color: "#1A0F0A", fontWeight: 600 }}>{v}</span>
          </div>
        ))}
      </div>
      <button onClick={onFinish} style={{ width: "100%", background: "#B5451B", color: "#fff", border: "none", borderRadius: 16, padding: "14px", fontSize: 15, fontWeight: 700, cursor: "pointer", fontFamily: "inherit" }}>
        View My Matches →
      </button>
    </div>
  );
}

// ── Main Onboarding Component ─────────────────────────────────────────────────
export default function VivahOnboarding({ uid, email, onComplete }) {
  const [step, setStep] = useState(0);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [formData, setFormData] = useState({
    name: "", dob: "", gender: "", maritalStatus: "", about: "",
    height: "", bodyType: "", complexion: "", diet: "", smoking: "", drinking: "",
    education: "", college: "", profession: "", company: "", income: "", city: "", state: "",
    religion: "", caste: "", subCaste: "", motherTongue: "", country: "",
    familyType: "", familyStatus: "", fatherOcc: "", motherOcc: "", brothers: "", sisters: "", familyCity: "",
    rashi: "", nakshatra: "", gothra: "", manglik: "", birthTime: "", birthPlace: "",
    prefAgeMin: "", prefAgeMax: "", prefReligion: [], prefEducation: [], prefLocation: [], prefManglik: "",
  });

  const next = () => setStep(s => s + 1);
  const back = () => setStep(s => Math.max(s - 1, 0));
  const TOTAL = 7; // total form steps excluding done

  // ── Save to Firebase ──────────────────────────────────────
  const saveToFirebase = async () => {
    setSaving(true);
    setSaveError("");
    try {
      await setDoc(doc(db, "users", uid), {
        uid,
        email: email || "",
        ...formData,
        profileComplete: true,
        updatedAt: serverTimestamp(),
      }, { merge: true });
      setStep(7); // go to done screen
    } catch (err) {
      console.error("Error saving profile:", err);
      setSaveError("Failed to save profile. Please try again.");
    }
    setSaving(false);
  };

  const screens = [
    <BasicInfo      data={formData} setData={setFormData} onNext={next} onBack={back} />,
    <AppearanceInfo data={formData} setData={setFormData} onNext={next} onBack={back} />,
    <EducationInfo  data={formData} setData={setFormData} onNext={next} onBack={back} />,
    <ReligionInfo   data={formData} setData={setFormData} onNext={next} onBack={back} />,
    <FamilyInfo     data={formData} setData={setFormData} onNext={next} onBack={back} />,
    <HoroscopeInfo  data={formData} setData={setFormData} onNext={next} onBack={back} />,
    <PartnerPref    data={formData} setData={setFormData}
      onNext={saveToFirebase}
      onBack={back}
    />,
    <DoneScreen data={formData} onFinish={onComplete} />,
  ];

  return (
    <div style={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "100vh", background: "#F0EBE3", fontFamily: "'Palatino Linotype', Georgia, serif" }}>
      <div style={{ width: 390, minHeight: 844, background: "#FDFAF6", borderRadius: 44, overflow: "hidden", display: "flex", flexDirection: "column", boxShadow: "0 32px 80px rgba(0,0,0,0.18)" }}>
        <div style={{ padding: "52px 24px 0" }}>
          {step < 7 && <ProgressBar current={step + 1} total={TOTAL} />}
        </div>
        <div style={{ flex: 1, overflowY: "auto", padding: "16px 24px 32px" }}>
          {saveError && (
            <div style={{ background: "#FEE2E2", color: "#991B1B", borderRadius: 10, padding: "10px 14px", fontSize: 13, marginBottom: 12 }}>
              ⚠ {saveError}
            </div>
          )}
          {saving ? (
            <div style={{ textAlign: "center", padding: "60px 0" }}>
              <div style={{ fontSize: 36, marginBottom: 16 }}>💾</div>
              <div style={{ fontSize: 16, fontWeight: 700, color: "#1A0F0A", marginBottom: 8 }}>Saving your profile...</div>
              <div style={{ fontSize: 13, color: "#8A7067" }}>Just a moment</div>
            </div>
          ) : screens[step]}
        </div>
      </div>
    </div>
  );
}