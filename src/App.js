import React, { useEffect, useState } from "react";

/**
 * Allowed credentials (Demo).
 * Format: "10digit": { password: "plainTextDemo", role: "admin"|"user", name: "Display Name" }
 *
 * CHANGE these values to the real numbers/passwords you want to allow.
 * NOTE: This is demo/local. For production move credentials to secure server/Firebase.
 */
const allowedUsers = {
  "8839661449": { password: "admin@123", role: "admin", name: "Admin" },
  "9131141980": { password: "userA@123", role: "user", name: "User A" },
  "9244109832": { password: "userB@123", role: "user", name: "User B" },
};

// Helpers
function normalizePhone(input = "") {
  const digits = (input + "").replace(/\D/g, "");
  return digits.length > 10 ? digits.slice(digits.length - 10) : digits;
}
function nowISO() { return new Date().toISOString(); }

/* ---------- Main App ---------- */
export default function App() {
  const [currentUser, setCurrentUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem("rd_current_user") || "null"); } catch { return null; }
  });
  const [role, setRole] = useState(() => localStorage.getItem("rd_current_role") || "user");

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem("rd_current_user", JSON.stringify(currentUser));
      localStorage.setItem("rd_current_role", role);
    } else {
      localStorage.removeItem("rd_current_user");
      localStorage.removeItem("rd_current_role");
    }
  }, [currentUser, role]);

  function handleLogout() {
    setCurrentUser(null);
    setRole("user");
  }

  return (
    <div style={{ fontFamily: "Segoe UI, Roboto, sans-serif" }}>
      {!currentUser ? (
        <Login onSuccess={(user, r) => { setCurrentUser(user); setRole(r); }} />
      ) : (
        <Dashboard currentUser={currentUser} role={role} onLogout={handleLogout} />
      )}
    </div>
  );
}

/* ---------- Login Component (phone + password) ---------- */
function Login({ onSuccess }) {
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");

  function submitLogin(e) {
    e && e.preventDefault();
    const norm = normalizePhone(phone);
    if (!norm || norm.length !== 10) { setErr("कृपया मान्य 10-अंकों का मोबाइल नंबर डालें"); return; }
    if (!password) { setErr("कृपया पासवर्ड डालें"); return; }

    const allowed = allowedUsers[norm];
    if (!allowed) { setErr("यह ID मान्य नहीं है।"); return; }
    if (allowed.password !== password) { setErr("गलत पासवर्ड।"); return; }

    // success
    const user = { uid: `local_${norm}`, phoneNumber: norm, name: allowed.name || "" };
    onSuccess(user, allowed.role);
    setErr("");
  }

  return (
    <div style={{ minHeight: "100vh", background: "#fff7ed", display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}>
      <div style={{ width: 420, background: "#fff", padding: 20, borderRadius: 8, boxShadow: "0 6px 18px rgba(0,0,0,0.06)" }}>
        <h2 style={{ margin: 0, marginBottom: 8, color: "#c2410c" }}>🚩 मंदिर दर्शन – खण्डवा</h2>
        <p style={{ marginTop: 0, marginBottom: 12 }}>लॉगिन करें (सिर्फ प्राधिकृत नंबर)</p>

        <form onSubmit={submitLogin}>
          <div style={{ marginBottom: 8 }}>
            <input value={phone} onChange={(e)=>setPhone(e.target.value)} placeholder="मोबाइल नंबर (10-अंकों)" style={{ width: "100%", padding: 10, borderRadius: 6, border: "1px solid #ddd" }} />
          </div>

          <div style={{ marginBottom: 8 }}>
            <input type="password" value={password} onChange={(e)=>setPassword(e.target.value)} placeholder="पासवर्ड" style={{ width: "100%", padding: 10, borderRadius: 6, border: "1px solid #ddd" }} />
          </div>

          {err && <div style={{ color: "crimson", marginBottom: 8 }}>{err}</div>}

          <div style={{ display: "flex", gap: 8 }}>
            <button type="submit" style={{ flex: 1, padding: 10, background: "#f97316", color: "#fff", border: "none", borderRadius: 6, fontWeight: 700 }}>Login</button>
          </div>
        </form>

        <div style={{ marginTop: 12, fontSize: 13, color: "#6b7280" }}>
          <div>Allowed (Demo):</div>
          <ul>
            {Object.keys(allowedUsers).map(p => (
              <li key={p}>{p} — {allowedUsers[p].role} — <small>(password hidden)</small></li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

/* ---------- Dashboard (after login) ---------- */
function Dashboard({ currentUser, role, onLogout }) {
  const [refreshKey, setRefreshKey] = useState(0);

  return (
    <div style={{ minHeight: "100vh", background: "#f8fafc" }}>
      <Header currentUser={currentUser} role={role} onLogout={onLogout} />
      <main style={{ maxWidth: 980, margin: "20px auto", padding: 12 }}>
        <AddTempleForm currentUser={currentUser} onSaved={() => setRefreshKey(k => k + 1)} />
        <div style={{ marginTop: 20, background: "#fff", padding: 12, borderRadius: 8 }}>
          <h3 style={{ margin: 0, marginBottom: 12 }}>{role === "admin" ? "सभी मंदिर की एंट्री" : "मेरी एंट्री"}</h3>
          <TempleList key={refreshKey} currentUser={currentUser} role={role} />
        </div>
      </main>
      <footer style={{ textAlign: "center", padding: 12, color: "#6b7280" }}>
     © 2025 मंदिर दर्शन – खण्डवा | Ideal Techs, Khandwa
      </footer>
    </div>
  );
}

function Header({ currentUser, role, onLogout }) {
  return (
    <header style={{ background: "#FFF7ED", padding: 12, borderBottom: "1px solid #f1f1f1" }}>
      <div style={{ maxWidth: 980, margin: "0 auto", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div>
          <div style={{ fontWeight: 700, color: "#c2410c" }}>🚩 मंदिर दर्शन – खण्डवा</div>
          <div style={{ fontSize: 13, color: "#374151" }}>महापौर श्रीमती अमृता अमर यादव जी की प्रेरणा से</div>
        </div>
        <div style={{ textAlign: "right" }}>
          <div style={{ fontSize: 14, fontWeight: 700 }}>{currentUser.phoneNumber}</div>
          <div style={{ fontSize: 12, color: "#6b7280" }}>{role.toUpperCase()}</div>
          <div style={{ marginTop: 8, display: "flex", gap: 8, justifyContent: "flex-end" }}>
            <button onClick={onLogout} style={{ padding: "6px 10px", borderRadius: 6, border: "1px solid #e5e7eb", background: "#fff" }}>Logout</button>
          </div>
        </div>
      </div>
    </header>
  );
}

/* ---------- AddTempleForm (same as demo earlier) ---------- */
function AddTempleForm({ currentUser, onSaved }) {
  const [form, setForm] = useState({
    templeName: "", deity: "", gali: "", ward: "",
    managerName: "", managerPhone: "",
    photoFile: null, photoPreview: "", lat: "", lng: "",
    neighbors: Array.from({ length: 5 }, () => ({ name: "", phone: "" })),
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => setForm(f => ({ ...f, lat: pos.coords.latitude.toFixed(6), lng: pos.coords.longitude.toFixed(6) })),
        () => {},
        { enableHighAccuracy: true }
      );
    }
  }, []);

  function handlePhoto(e) {
    const file = e.target.files && e.target.files[0];
    if (file) setForm(f => ({ ...f, photoFile: file, photoPreview: URL.createObjectURL(file) }));
  }

  function isPhoneValid(p) {
    if (!p) return false;
    const digits = p.replace(/\D/g, "");
    return digits.length >= 10 && digits.length <= 13;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.templeName.trim()) return alert("मंदिर का नाम भरें");
    if (!form.deity.trim()) return alert("भगवान का नाम चुनें");
    if (!form.gali.trim()) return alert("गली नाम भरें");
    if (!form.ward.trim()) return alert("वार्ड नाम भरें");
    if (!form.managerName.trim()) return alert("प्रबंधक का नाम भरें");
    if (!isPhoneValid(form.managerPhone)) return alert("प्रबंधक मोबाइल सही भरें");

    setSaving(true);
    try {
      const payload = {
        templeName: form.templeName, deity: form.deity, gali: form.gali, ward: form.ward,
        managerName: form.managerName, managerPhone: form.managerPhone,
        photoPreview: form.photoPreview || "", lat: form.lat || null, lng: form.lng || null,
        neighbors: form.neighbors.filter(n => n.name.trim() || n.phone.trim()),
        createdByPhone: normalizePhone(currentUser.phoneNumber),
        createdAt: nowISO(),
      };

      const all = JSON.parse(localStorage.getItem("mandir_list") || "[]");
      all.unshift(payload);
      localStorage.setItem("mandir_list", JSON.stringify(all));

      setForm({ templeName: "", deity: "", gali: "", ward: "", managerName: "", managerPhone: "", photoFile: null, photoPreview: "", lat: form.lat, lng: form.lng, neighbors: Array.from({ length: 5 }, () => ({ name: "", phone: "" })) });
      onSaved && onSaved();
      alert("मंदिर की जानकारी सेव हो गई ✅");
    } catch (e) {
      console.error(e);
      alert("सेव करने में समस्या आई");
    } finally { setSaving(false); }
  }

  function updateNeighbor(i, key, value) {
    const arr = [...form.neighbors]; arr[i] = { ...arr[i], [key]: value }; setForm({ ...form, neighbors: arr });
  }

  return (
    <div style={{ background: "#fff", padding: 12, borderRadius: 8 }}>
      <h3 style={{ marginTop: 0 }}>➕ नया मंदिर जोड़ें</h3>
      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom: 8 }}><input value={form.templeName} onChange={e=>setForm({...form, templeName: e.target.value})} placeholder="मंदिर का नाम" style={{ width: "100%", padding: 8, borderRadius: 6, border: "1px solid #e5e7eb" }} /></div>
        <div style={{ marginBottom: 8 }}><input value={form.deity} onChange={e=>setForm({...form, deity: e.target.value})} placeholder="किस भगवान का है" style={{ width: "100%", padding: 8, borderRadius: 6, border: "1px solid #e5e7eb" }} /></div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 8 }}>
          <input value={form.gali} onChange={e=>setForm({...form, gali: e.target.value})} placeholder="गली का नाम" style={{ padding: 8, borderRadius: 6, border: "1px solid #e5e7eb" }} />
          <input value={form.ward} onChange={e=>setForm({...form, ward: e.target.value})} placeholder="वार्ड का नाम" style={{ padding: 8, borderRadius: 6, border: "1px solid #e5e7eb" }} />
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 8 }}>
          <input value={form.managerName} onChange={e=>setForm({...form, managerName: e.target.value})} placeholder="प्रबंधक का नाम" style={{ padding: 8, borderRadius: 6, border: "1px solid #e5e7eb" }} />
          <input value={form.managerPhone} onChange={e=>setForm({...form, managerPhone: e.target.value})} placeholder="प्रबंधक का मोबाइल नंबर" style={{ padding: 8, borderRadius: 6, border: "1px solid #e5e7eb" }} />
        </div>

        <div style={{ marginBottom: 8 }}>
          <label>📸 फोटो (कैमरा)</label>
          <input type="file" accept="image/*" capture="environment" onChange={handlePhoto} />
          {form.photoPreview && <img src={form.photoPreview} alt="preview" style={{ marginTop: 8, width: 140, height: 140, objectFit: "cover", borderRadius: 6 }} />}
        </div>

        <div style={{ marginBottom: 8 }}>
          <div>📍 लोकेशन: {form.lat || "--"}, {form.lng || "--"}</div>
          <button type="button" onClick={() => {
            if (navigator.geolocation) navigator.geolocation.getCurrentPosition(pos => setForm(f => ({ ...f, lat: pos.coords.latitude.toFixed(6), lng: pos.coords.longitude.toFixed(6) })));
            else alert("लोकेशन उपलब्ध नहीं");
          }} style={{ marginTop: 6, padding: "6px 10px", borderRadius: 6, border: "1px solid #e5e7eb" }}>री-फेच लोकेशन</button>
        </div>

        <div style={{ marginBottom: 8 }}>
          <div style={{ fontWeight: 700, marginBottom: 6 }}>👥 आसपास के 5 लोग (वैकल्पिक)</div>
          {form.neighbors.map((n,i)=>(
            <div key={i} style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 6 }}>
              <input value={n.name} onChange={e=>updateNeighbor(i, "name", e.target.value)} placeholder={`नाम ${i+1}`} style={{ padding: 8, borderRadius: 6, border: "1px solid #e5e7eb" }} />
              <input value={n.phone} onChange={e=>updateNeighbor(i, "phone", e.target.value)} placeholder={`मोबाइल ${i+1}`} style={{ padding: 8, borderRadius: 6, border: "1px solid #e5e7eb" }} />
            </div>
          ))}
        </div>

        <div><button type="submit" disabled={saving} style={{ padding: 10, width: "100%", background: "#f97316", color: "#fff", border: "none", borderRadius: 6, fontWeight: 700 }}>{saving ? "सेव कर रहे..." : "✅ सेव करें"}</button></div>
      </form>
    </div>
  );
}

/* ---------- TempleList ---------- */
function TempleList({ currentUser, role }) {
  const [items, setItems] = useState([]);

  useEffect(() => {
    const load = () => {
      const all = JSON.parse(localStorage.getItem("mandir_list") || "[]");
      if (role === "admin") setItems(all);
      else {
        const mine = all.filter(x => x.createdByPhone === normalizePhone(currentUser.phoneNumber));
        setItems(mine);
      }
    };
    load();
    window.addEventListener("storage", load);
    return () => window.removeEventListener("storage", load);
  }, [currentUser, role]);

  if (!items.length) return <div style={{ color: "#6b7280" }}>कोई एंट्री नहीं मिली।</div>;

  return (
    <div style={{ display: "grid", gap: 10 }}>
      {items.map((t, i) => (
        <div key={i} style={{ background: "#fff", padding: 12, borderRadius: 8, border: "1px solid #eef2f6" }}>
          <div style={{ fontWeight: 700 }}>{t.templeName} {t.deity ? `— ${t.deity}` : ""}</div>
          <div style={{ color: "#6b7280" }}>{t.gali}, {t.ward}</div>
          <div style={{ marginTop: 6 }}>प्रबंधक: {t.managerName} • {t.managerPhone}</div>
          {t.photoPreview && <img src={t.photoPreview} alt="p" style={{ marginTop: 8, width: "100%", maxHeight: 220, objectFit: "cover", borderRadius: 6 }} />}
          <div style={{ fontSize: 12, color: "#9ca3af", marginTop: 6 }}>Saved: {new Date(t.createdAt).toLocaleString()}</div>
        </div>
      ))}
    </div>
  );
}
