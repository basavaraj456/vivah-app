import { useState } from "react";

const RELIGIONS = ["Hindu", "Muslim", "Christian", "Sikh", "Jain", "Buddhist", "Any"];
const CASTES = ["Brahmin", "Kshatriya", "Vaishya", "Reddy", "Naidu", "Lingayat", "Vokkaliga", "SC/ST", "Any"];
const EDUCATION = ["Any", "Graduate", "Post Graduate", "Doctorate", "Professional Degree"];
const PROFESSIONS = ["Any", "Software/IT", "Doctor", "Engineer", "Teacher", "Business", "Government Job", "CA/Finance", "Lawyer", "Other"];
const INCOME = ["Any", "Below ₹2L", "₹2L–₹5L", "₹5L–₹10L", "₹10L–₹20L", "₹20L–₹50L", "Above ₹50L"];
const LOCATIONS = ["Same City", "Same State", "Anywhere in India", "Open to NRI", "Any"];
const COMPLEXIONS = ["Any", "Fair", "Wheatish", "Dusky"];
const DIETS = ["Any", "Vegetarian", "Non-Vegetarian", "Eggetarian"];
const MARITAL = ["Never Married", "Divorced", "Widowed", "Any"];
const MANGLIK = ["Doesn't Matter", "Non-Manglik Only", "Manglik Only", "Anshik Manglik OK"];
const FAMILY_STATUS = ["Any", "Middle Class", "Upper Middle Class", "Rich", "Affluent"];
const MOTHER_TONGUE = ["Any", "Kannada", "Telugu", "Tamil", "Hindi", "Marathi", "Malayalam", "Gujarati", "Punjabi"];

const ALL_PROFILES = [
  { id: 1, name: "Priya Sharma",  age: 27, height: 163, religion: "Hindu", caste: "Brahmin", profession: "Software/IT",   income: "₹10L–₹20L", location: "Same City",         diet: "Vegetarian",     complexion: "Fair",     marital: "Never Married", manglik: "Non-Manglik Only", familyStatus: "Upper Middle Class", motherTongue: "Kannada",  initials: "PS", color: "#E8A598" },
  { id: 2, name: "Ananya Reddy",  age: 25, height: 158, religion: "Hindu", caste: "Reddy",   profession: "Doctor",         income: "₹20L–₹50L", location: "Same State",        diet: "Non-Vegetarian", complexion: "Wheatish", marital: "Never Married", manglik: "Doesn't Matter",  familyStatus: "Rich",               motherTongue: "Telugu",   initials: "AR", color: "#A8C5DA" },
  { id: 3, name: "Meera Patel",   age: 28, height: 165, religion: "Jain",  caste: "Any",     profession: "CA/Finance",     income: "₹10L–₹20L", location: "Anywhere in India", diet: "Vegetarian",     complexion: "Fair",     marital: "Never Married", manglik: "Doesn't Matter",  familyStatus: "Middle Class",       motherTongue: "Gujarati", initials: "MP", color: "#B5D5C5" },
  { id: 4, name: "Kavya Nair",    age: 26, height: 160, religion: "Hindu", caste: "Any",     profession: "Engineer",       income: "₹5L–₹10L",  location: "Same State",        diet: "Eggetarian",     complexion: "Dusky",    marital: "Never Married", manglik: "Non-Manglik Only", familyStatus: "Middle Class",       motherTongue: "Malayalam",initials: "KN", color: "#D4B5E8" },
  { id: 5, name: "Ritu Agarwal",  age: 24, height: 155, religion: "Hindu", caste: "Vaishya", profession: "Teacher",        income: "₹2L–₹5L",   location: "Same City",         diet: "Vegetarian",     complexion: "Fair",     marital: "Never Married", manglik: "Manglik Only",    familyStatus: "Middle Class",       motherTongue: "Hindi",    initials: "RA", color: "#F5B8C4" },
  { id: 6, name: "Deepika Singh", age: 30, height: 168, religion: "Sikh",  caste: "Any",     profession: "Software/IT",    income: "₹20L–₹50L", location: "Open to NRI",       diet: "Non-Vegetarian", complexion: "Wheatish", marital: "Divorced",      manglik: "Doesn't Matter",  familyStatus: "Upper Middle Class", motherTongue: "Punjabi",  initials: "DS", color: "#AAD4E8" },
  { id: 7, name: "Pooja Mehta",   age: 27, height: 162, religion: "Jain",  caste: "Any",     profession: "Business",       income: "₹10L–₹20L", location: "Same City",         diet: "Vegetarian",     complexion: "Fair",     marital: "Never Married", manglik: "Non-Manglik Only", familyStatus: "Rich",               motherTongue: "Gujarati", initials: "PM", color: "#C8E6C9" },
  { id: 8, name: "Sunita Joshi",  age: 29, height: 157, religion: "Hindu", caste: "Brahmin", profession: "Government Job", income: "₹5L–₹10L",  location: "Same State",        diet: "Vegetarian",     complexion: "Wheatish", marital: "Never Married", manglik: "Doesn't Matter",  familyStatus: "Middle Class",       motherTongue: "Kannada",  initials: "SJ", color: "#F0C9A0" },
];

const DEFAULT_FILTERS = {
  ageMin: 22, ageMax: 32, heightMin: 150, heightMax: 180,
  religion: [], caste: [], education: [], profession: [],
  income: [], location: [], diet: [], complexion: [],
  marital: [], manglik: "", familyStatus: [], motherTongue: [],
};

function matchesFilter(p, f) {
  if (p.age < f.ageMin || p.age > f.ageMax) return false;
  if (p.height < f.heightMin || p.height > f.heightMax) return false;
  if (f.religion.length > 0 && !f.religion.includes("Any") && !f.religion.includes(p.religion)) return false;
  if (f.caste.length > 0 && !f.caste.includes("Any") && !f.caste.includes(p.caste)) return false;
  if (f.profession.length > 0 && !f.profession.includes("Any") && !f.profession.includes(p.profession)) return false;
  if (f.location.length > 0 && !f.location.includes("Any") && !f.location.includes(p.location)) return false;
  if (f.diet.length > 0 && !f.diet.includes("Any") && !f.diet.includes(p.diet)) return false;
  if (f.complexion.length > 0 && !f.complexion.includes("Any") && !f.complexion.includes(p.complexion)) return false;
  if (f.marital.length > 0 && !f.marital.includes("Any") && !f.marital.includes(p.marital)) return false;
  if (f.manglik && f.manglik !== "Doesn't Matter" && f.manglik !== p.manglik) return false;
  if (f.familyStatus.length > 0 && !f.familyStatus.includes("Any") && !f.familyStatus.includes(p.familyStatus)) return false;
  if (f.motherTongue.length > 0 && !f.motherTongue.includes("Any") && !f.motherTongue.includes(p.motherTongue)) return false;
  return true;
}

function ChipGroup({ options, value, onChange, multi = true }) {
  const selected = Array.isArray(value) ? value : value ? [value] : [];
  const toggle = (opt) => {
    if (multi) {
      if (opt === "Any") { onChange(["Any"]); return; }
      const without = selected.filter(x => x !== "Any");
      onChange(without.includes(opt) ? without.filter(x => x !== opt) : [...without, opt]);
    } else {
      onChange(opt === selected[0] ? "" : opt);
    }
  };
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 7, marginBottom: 4 }}>
      {options.map(o => {
        const active = selected.includes(o);
        return (
          <button key={o} onClick={() => toggle(o)} style={{
            padding: "6px 14px", borderRadius: 20, fontSize: 12, cursor: "pointer",
            fontFamily: "inherit", transition: "all 0.15s",
            background: active ? "#B5451B" : "#FFF5F0",
            color: active ? "#fff" : "#B5451B",
            border: `1px solid ${active ? "#B5451B" : "#F5DDD4"}`,
            fontWeight: active ? 600 : 400,
          }}>{o}</button>
        );
      })}
    </div>
  );
}

function RangeSlider({ label, minVal, maxVal, min, max, unit, onMinChange, onMaxChange }) {
  const pct = (v) => `${((v - min) / (max - min)) * 100}%`;
  return (
    <div style={{ marginBottom: 16 }}>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, color: "#8A7067", marginBottom: 10 }}>
        <span>{label}</span>
        <span style={{ fontWeight: 700, color: "#B5451B" }}>{minVal}{unit} – {maxVal}{unit}</span>
      </div>
      <div style={{ position: "relative", height: 24, margin: "0 8px" }}>
        <div style={{ position: "absolute", top: 10, left: 0, right: 0, height: 4, background: "#F5DDD4", borderRadius: 2 }} />
        <div style={{ position: "absolute", top: 10, left: pct(minVal), width: `${((maxVal - minVal) / (max - min)) * 100}%`, height: 4, background: "#B5451B", borderRadius: 2 }} />
        <input type="range" min={min} max={max} value={minVal}
          onChange={e => { const v = Number(e.target.value); if (v < maxVal - 1) onMinChange(v); }}
          style={{ position: "absolute", inset: 0, opacity: 0, cursor: "pointer", width: "100%" }} />
        <input type="range" min={min} max={max} value={maxVal}
          onChange={e => { const v = Number(e.target.value); if (v > minVal + 1) onMaxChange(v); }}
          style={{ position: "absolute", inset: 0, opacity: 0, cursor: "pointer", width: "100%" }} />
        {[minVal, maxVal].map((v, i) => (
          <div key={i} style={{ position: "absolute", top: 4, left: pct(v), transform: "translateX(-50%)", width: 16, height: 16, borderRadius: "50%", background: "#B5451B", border: "2px solid #fff", boxShadow: "0 1px 4px rgba(0,0,0,0.25)", pointerEvents: "none" }} />
        ))}
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: "#BBA99A", marginTop: 6 }}>
        <span>{min}{unit}</span><span>{max}{unit}</span>
      </div>
    </div>
  );
}

function FilterBadge({ label, onRemove }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 4, background: "#FFF0EB", border: "1px solid #F5DDD4", borderRadius: 20, padding: "3px 8px 3px 12px", fontSize: 12, color: "#B5451B" }}>
      {label}
      <button onClick={onRemove} style={{ background: "none", border: "none", cursor: "pointer", color: "#B5451B", fontSize: 16, padding: "0 2px", lineHeight: 1 }}>×</button>
    </div>
  );
}

function SectionTitle({ icon, title }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8, margin: "18px 0 10px" }}>
      <span style={{ fontSize: 16 }}>{icon}</span>
      <span style={{ fontSize: 14, fontWeight: 700, color: "#1A0F0A" }}>{title}</span>
    </div>
  );
}

export default function PartnerPreferences() {
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [view, setView] = useState("filters");
  const [saved, setSaved] = useState(false);
  const [liked, setLiked] = useState([]);

  const set = (key, val) => setFilters(f => ({ ...f, [key]: val }));
  const matched = ALL_PROFILES.filter(p => matchesFilter(p, filters));

  const activeBadges = [
    ...filters.religion.filter(x => x !== "Any").map(x => ({ label: x, key: "religion", val: x })),
    ...filters.profession.filter(x => x !== "Any").map(x => ({ label: x, key: "profession", val: x })),
    ...filters.location.filter(x => x !== "Any").map(x => ({ label: x, key: "location", val: x })),
    ...filters.diet.filter(x => x !== "Any").map(x => ({ label: x, key: "diet", val: x })),
    ...filters.marital.filter(x => x !== "Any").map(x => ({ label: x, key: "marital", val: x })),
    ...filters.motherTongue.filter(x => x !== "Any").map(x => ({ label: x, key: "motherTongue", val: x })),
  ];

  const fLabel = { fontSize: 12, fontWeight: 600, color: "#8A7067", marginBottom: 8, letterSpacing: 0.3 };
  const card = { background: "#fff", borderRadius: 16, padding: "14px 16px", border: "1px solid #F5EDE8", marginBottom: 2 };

  if (view === "results") {
    return (
      <div style={S.shell}>
        <div style={S.app}>
          <div style={S.header}>
            <button onClick={() => setView("filters")} style={S.backBtn}>← Edit Filters</button>
            <span style={{ fontSize: 15, fontWeight: 700, color: "#1A0F0A" }}>Matches</span>
            <span style={{ fontSize: 13, color: "#B5451B", fontWeight: 700 }}>{matched.length} found</span>
          </div>
          <div style={{ flex: 1, overflowY: "auto", padding: 16 }}>
            {activeBadges.length > 0 && (
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 12 }}>
                {activeBadges.map((f, i) => (
                  <FilterBadge key={i} label={f.label} onRemove={() => set(f.key, filters[f.key].filter(x => x !== f.val))} />
                ))}
              </div>
            )}
            {matched.length === 0 ? (
              <div style={{ textAlign: "center", padding: "48px 24px" }}>
                <div style={{ fontSize: 48, marginBottom: 12 }}>🔍</div>
                <div style={{ fontSize: 16, fontWeight: 700, color: "#1A0F0A", marginBottom: 8 }}>No matches found</div>
                <div style={{ fontSize: 13, color: "#8A7067", marginBottom: 20 }}>Try relaxing some filters to see more profiles.</div>
                <button onClick={() => setView("filters")} style={{ background: "#B5451B", color: "#fff", border: "none", borderRadius: 14, padding: "12px 24px", fontSize: 14, fontWeight: 700, cursor: "pointer", fontFamily: "inherit" }}>Adjust Filters</button>
              </div>
            ) : (
              <>
                <div style={{ fontSize: 12, color: "#8A7067", marginBottom: 12 }}>{matched.length} profiles match your preferences</div>
                {matched.map(p => (
                  <div key={p.id} style={{ background: "#fff", borderRadius: 18, padding: 14, marginBottom: 12, boxShadow: "0 2px 12px rgba(181,69,27,0.07)", border: "1px solid #F5EDE8" }}>
                    <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
                      <div style={{ width: 52, height: 52, borderRadius: "50%", background: `linear-gradient(135deg, ${p.color}, ${p.color}99)`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 17, fontWeight: 700, color: "#fff", flexShrink: 0 }}>{p.initials}</div>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: 15, fontWeight: 700, color: "#1A0F0A" }}>{p.name}</div>
                        <div style={{ fontSize: 12, color: "#8A7067" }}>{p.age} yrs • {p.height} cm • {p.profession}</div>
                        <div style={{ fontSize: 12, color: "#B5451B", marginTop: 2 }}>{p.religion} • {p.motherTongue}</div>
                      </div>
                      <button onClick={() => setLiked(l => l.includes(p.id) ? l.filter(x => x !== p.id) : [...l, p.id])}
                        style={{ background: liked.includes(p.id) ? "#FFF0EB" : "#FFF0EB", border: "none", borderRadius: 10, padding: "8px 10px", fontSize: 18, cursor: "pointer", color: liked.includes(p.id) ? "#e74c6b" : "#B5451B" }}>
                        {liked.includes(p.id) ? "♥" : "♡"}
                      </button>
                    </div>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 10 }}>
                      {[p.diet, p.marital, p.familyStatus, p.location].map(tag => (
                        <span key={tag} style={{ background: "#FFF5F0", color: "#8A7067", fontSize: 11, borderRadius: 20, padding: "3px 10px", border: "1px solid #F5DDD4" }}>{tag}</span>
                      ))}
                    </div>
                  </div>
                ))}
              </>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={S.shell}>
      <div style={S.app}>
        <div style={S.header}>
          <div>
            <div style={{ fontSize: 16, fontWeight: 700, color: "#1A0F0A" }}>Partner Preferences</div>
            <div style={{ fontSize: 11, color: "#8A7067" }}>Find your ideal match</div>
          </div>
          <button onClick={() => { setFilters(DEFAULT_FILTERS); setSaved(false); }} style={{ fontSize: 12, color: "#8A7067", background: "none", border: "none", cursor: "pointer", fontFamily: "inherit" }}>Reset all</button>
        </div>

        {/* Live match counter */}
        <div style={{ margin: "0 16px 4px", background: "linear-gradient(135deg, #B5451B, #D4725A)", borderRadius: 14, padding: "12px 16px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div>
            <div style={{ fontSize: 24, fontWeight: 800, color: "#fff" }}>{matched.length} matches</div>
            <div style={{ fontSize: 12, color: "rgba(255,255,255,0.8)" }}>updating as you filter</div>
          </div>
          <button onClick={() => { setSaved(true); setView("results"); }} style={{ background: "#fff", color: "#B5451B", border: "none", borderRadius: 12, padding: "10px 16px", fontSize: 13, fontWeight: 700, cursor: "pointer", fontFamily: "inherit" }}>
            View →
          </button>
        </div>

        {activeBadges.length > 0 && (
          <div style={{ padding: "10px 16px 0", display: "flex", flexWrap: "wrap", gap: 6 }}>
            {activeBadges.map((f, i) => (
              <FilterBadge key={i} label={f.label} onRemove={() => set(f.key, filters[f.key].filter(x => x !== f.val))} />
            ))}
          </div>
        )}

        <div style={{ flex: 1, overflowY: "auto", padding: "0 16px 24px" }}>

          <SectionTitle icon="🎂" title="Age" />
          <div style={card}>
            <RangeSlider label="Age range" minVal={filters.ageMin} maxVal={filters.ageMax} min={18} max={60} unit=" yrs" onMinChange={v => set("ageMin", v)} onMaxChange={v => set("ageMax", v)} />
          </div>

          <SectionTitle icon="📏" title="Height" />
          <div style={card}>
            <RangeSlider label="Height range" minVal={filters.heightMin} maxVal={filters.heightMax} min={140} max={200} unit=" cm" onMinChange={v => set("heightMin", v)} onMaxChange={v => set("heightMax", v)} />
          </div>

          <SectionTitle icon="🙏" title="Religion & Community" />
          <div style={card}>
            <div style={fLabel}>Religion</div>
            <ChipGroup options={RELIGIONS} value={filters.religion} onChange={v => set("religion", v)} />
            <div style={{ ...fLabel, marginTop: 12 }}>Caste</div>
            <ChipGroup options={CASTES} value={filters.caste} onChange={v => set("caste", v)} />
            <div style={{ ...fLabel, marginTop: 12 }}>Mother Tongue</div>
            <ChipGroup options={MOTHER_TONGUE} value={filters.motherTongue} onChange={v => set("motherTongue", v)} />
          </div>

          <SectionTitle icon="🎓" title="Education & Career" />
          <div style={card}>
            <div style={fLabel}>Education</div>
            <ChipGroup options={EDUCATION} value={filters.education} onChange={v => set("education", v)} />
            <div style={{ ...fLabel, marginTop: 12 }}>Profession</div>
            <ChipGroup options={PROFESSIONS} value={filters.profession} onChange={v => set("profession", v)} />
            <div style={{ ...fLabel, marginTop: 12 }}>Annual Income</div>
            <ChipGroup options={INCOME} value={filters.income} onChange={v => set("income", v)} />
          </div>

          <SectionTitle icon="📍" title="Location" />
          <div style={card}>
            <ChipGroup options={LOCATIONS} value={filters.location} onChange={v => set("location", v)} />
          </div>

          <SectionTitle icon="🌿" title="Lifestyle" />
          <div style={card}>
            <div style={fLabel}>Diet</div>
            <ChipGroup options={DIETS} value={filters.diet} onChange={v => set("diet", v)} />
            <div style={{ ...fLabel, marginTop: 12 }}>Complexion</div>
            <ChipGroup options={COMPLEXIONS} value={filters.complexion} onChange={v => set("complexion", v)} />
          </div>

          <SectionTitle icon="💍" title="Marital Status" />
          <div style={card}>
            <ChipGroup options={MARITAL} value={filters.marital} onChange={v => set("marital", v)} />
          </div>

          <SectionTitle icon="⭐" title="Horoscope" />
          <div style={card}>
            <div style={fLabel}>Manglik Preference</div>
            <ChipGroup options={MANGLIK} value={filters.manglik ? [filters.manglik] : []} onChange={v => set("manglik", v[0] || "")} multi={false} />
          </div>

          <SectionTitle icon="👨‍👩‍👧‍👦" title="Family Background" />
          <div style={card}>
            <div style={fLabel}>Family Status</div>
            <ChipGroup options={FAMILY_STATUS} value={filters.familyStatus} onChange={v => set("familyStatus", v)} />
          </div>

          <button onClick={() => { setSaved(true); setView("results"); }} style={{
            width: "100%", background: "#B5451B", color: "#fff", border: "none",
            borderRadius: 16, padding: "14px", fontSize: 15, fontWeight: 700,
            cursor: "pointer", fontFamily: "inherit", marginTop: 16,
          }}>
            Search {matched.length} Matches →
          </button>
          {saved && <div style={{ textAlign: "center", fontSize: 12, color: "#22C55E", marginTop: 8, fontWeight: 600 }}>✓ Preferences saved</div>}
        </div>
      </div>
    </div>
  );
}

const S = {
  shell: { display: "flex", justifyContent: "center", alignItems: "center", minHeight: "100vh", background: "#F0EBE3", fontFamily: "'Palatino Linotype', 'Book Antiqua', Palatino, serif" },
  app: { width: 390, height: 844, background: "#FDFAF6", borderRadius: 44, overflow: "hidden", display: "flex", flexDirection: "column", boxShadow: "0 32px 80px rgba(0,0,0,0.18)" },
  header: { padding: "52px 20px 14px", background: "#FDFAF6", display: "flex", alignItems: "center", justifyContent: "space-between", borderBottom: "1px solid #F0EAE0", flexShrink: 0 },
  backBtn: { background: "none", border: "none", color: "#B5451B", fontSize: 13, fontWeight: 600, cursor: "pointer", fontFamily: "inherit", padding: 0 },
};