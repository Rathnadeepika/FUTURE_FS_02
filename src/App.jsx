import { useState, useEffect, useRef } from "react";

const INITIAL_LEADS = [
  { id: 1, name: "Sarah Chen", email: "sarah@techcorp.io", source: "Contact Form", status: "new", notes: "Interested in enterprise plan. Follow up Monday.", createdAt: "2026-05-20", lastContact: null },
  { id: 2, name: "Marcus Rivera", email: "m.rivera@designhaus.com", source: "LinkedIn", status: "contacted", notes: "Had a 20min call. Needs pricing deck.", createdAt: "2026-05-18", lastContact: "2026-05-22" },
  { id: 3, name: "Priya Nair", email: "priya@startup.xyz", source: "Referral", status: "converted", notes: "Signed on the Pro plan. Onboarding next week.", createdAt: "2026-05-10", lastContact: "2026-05-23" },
  { id: 4, name: "Tom Walsh", email: "twalsh@bigco.net", source: "Website", status: "new", notes: "", createdAt: "2026-05-24", lastContact: null },
];

const STATUS_CONFIG = {
  new: { label: "New", color: "#60a5fa", bg: "rgba(96,165,250,0.12)", dot: "#3b82f6" },
  contacted: { label: "Contacted", color: "#fb923c", bg: "rgba(251,146,60,0.12)", dot: "#f97316" },
  converted: { label: "Converted", color: "#4ade80", bg: "rgba(74,222,128,0.12)", dot: "#22c55e" },
};

const SOURCES = ["Contact Form", "LinkedIn", "Referral", "Website", "Cold Email", "Event", "Other"];

let nextId = 5;

function Badge({ status }) {
  const c = STATUS_CONFIG[status];
  return (
    <span style={{
      display: "inline-flex", alignItems: "center", gap: 5, padding: "3px 10px",
      borderRadius: 20, background: c.bg, color: c.color, fontSize: 11,
      fontWeight: 700, letterSpacing: "0.06em", textTransform: "uppercase",
      border: `1px solid ${c.color}30`
    }}>
      <span style={{ width: 6, height: 6, borderRadius: "50%", background: c.dot, display: "inline-block" }} />
      {c.label}
    </span>
  );
}

function Avatar({ name }) {
  const initials = name.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase();
  const hue = name.charCodeAt(0) * 37 % 360;
  return (
    <div style={{
      width: 38, height: 38, borderRadius: 12, background: `hsl(${hue},55%,28%)`,
      border: `2px solid hsl(${hue},55%,40%)`, color: `hsl(${hue},80%,80%)`,
      display: "flex", alignItems: "center", justifyContent: "center",
      fontFamily: "'Instrument Serif', serif", fontSize: 14, fontWeight: 700,
      flexShrink: 0
    }}>{initials}</div>
  );
}

function Modal({ children, onClose }) {
  return (
    <div onClick={onClose} style={{
      position: "fixed", inset: 0, background: "rgba(0,0,0,0.7)", backdropFilter: "blur(6px)",
      zIndex: 1000, display: "flex", alignItems: "center", justifyContent: "center", padding: 20
    }}>
      <div onClick={e => e.stopPropagation()} style={{
        background: "#13131a", border: "1px solid #2a2a3a", borderRadius: 18,
        padding: 28, width: "100%", maxWidth: 520, maxHeight: "90vh", overflowY: "auto",
        boxShadow: "0 24px 64px rgba(0,0,0,0.6)"
      }}>
        {children}
      </div>
    </div>
  );
}

function StatCard({ label, value, color, sublabel }) {
  return (
    <div style={{
      background: "#0e0e17", border: "1px solid #1e1e2e", borderRadius: 14,
      padding: "18px 20px", flex: 1, minWidth: 100
    }}>
      <div style={{ fontSize: 28, fontFamily: "'Instrument Serif', serif", fontWeight: 700, color }}>{value}</div>
      <div style={{ fontSize: 11, color: "#666", textTransform: "uppercase", letterSpacing: "0.08em", marginTop: 2 }}>{label}</div>
      {sublabel && <div style={{ fontSize: 10, color: "#444", marginTop: 3 }}>{sublabel}</div>}
    </div>
  );
}

export default function MiniCRM() {
  const [leads, setLeads] = useState(INITIAL_LEADS);
  const [authed, setAuthed] = useState(false);
  const [pw, setPw] = useState("");
  const [pwErr, setPwErr] = useState(false);
  const [view, setView] = useState("list");
  const [filterStatus, setFilterStatus] = useState("all");
  const [filterSource, setFilterSource] = useState("all");
  const [search, setSearch] = useState("");
  const [showAddModal, setShowAddModal] = useState(false);
  const [editLead, setEditLead] = useState(null);
  const [detailLead, setDetailLead] = useState(null);
  const [newNote, setNewNote] = useState("");

  const handleLogin = () => {
    if (pw === "crm123") { setAuthed(true); setPwErr(false); }
    else { setPwErr(true); }
  };

  const filtered = leads.filter(l => {
    if (filterStatus !== "all" && l.status !== filterStatus) return false;
    if (filterSource !== "all" && l.source !== filterSource) return false;
    if (search && !l.name.toLowerCase().includes(search.toLowerCase()) && !l.email.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const stats = {
    total: leads.length,
    new: leads.filter(l => l.status === "new").length,
    contacted: leads.filter(l => l.status === "contacted").length,
    converted: leads.filter(l => l.status === "converted").length,
  };

  const updateStatus = (id, status) => {
    setLeads(ls => ls.map(l => l.id === id ? { ...l, status, lastContact: status !== "new" ? new Date().toISOString().slice(0, 10) : l.lastContact } : l));
    if (detailLead?.id === id) setDetailLead(prev => ({ ...prev, status }));
  };

  const deleteLead = (id) => {
    setLeads(ls => ls.filter(l => l.id !== id));
    setDetailLead(null);
  };

  const saveNote = (id) => {
    setLeads(ls => ls.map(l => l.id === id ? { ...l, notes: newNote } : l));
    setDetailLead(prev => ({ ...prev, notes: newNote }));
    setNewNote("");
  };

  if (!authed) return (
    <div style={{
      minHeight: "100vh", background: "#080810",
      display: "flex", alignItems: "center", justifyContent: "center",
      fontFamily: "'DM Sans', sans-serif"
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=DM+Sans:wght@300;400;500;600;700&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        input, textarea, select { font-family: inherit; }
        ::-webkit-scrollbar { width: 4px; } ::-webkit-scrollbar-track { background: #0e0e17; } ::-webkit-scrollbar-thumb { background: #2a2a3a; border-radius: 4px; }
        @keyframes fadeIn { from { opacity:0; transform:translateY(16px); } to { opacity:1; transform:translateY(0); } }
        .login-card { animation: fadeIn 0.5s ease; }
      `}</style>
      <div className="login-card" style={{
        background: "#0e0e17", border: "1px solid #1e1e2e", borderRadius: 20,
        padding: "48px 40px", width: 360, textAlign: "center",
        boxShadow: "0 32px 80px rgba(0,0,0,0.8)"
      }}>
        <div style={{ fontSize: 40, marginBottom: 8 }}>🔐</div>
        <h1 style={{ fontFamily: "'Instrument Serif', serif", fontSize: 26, color: "#f0f0f0", marginBottom: 4 }}>Admin Access</h1>
        <p style={{ color: "#555", fontSize: 13, marginBottom: 28 }}>Mini CRM · Lead Management</p>
        <input
          type="password" placeholder="Enter password" value={pw}
          onChange={e => { setPw(e.target.value); setPwErr(false); }}
          onKeyDown={e => e.key === "Enter" && handleLogin()}
          style={{
            width: "100%", padding: "12px 16px", borderRadius: 10, border: `1px solid ${pwErr ? "#ef4444" : "#2a2a3a"}`,
            background: "#13131a", color: "#f0f0f0", fontSize: 14, outline: "none", marginBottom: 8
          }}
        />
        {pwErr && <p style={{ color: "#ef4444", fontSize: 12, marginBottom: 8 }}>Incorrect password. Hint: crm123</p>}
        <button onClick={handleLogin} style={{
          width: "100%", padding: "12px", borderRadius: 10, border: "none",
          background: "linear-gradient(135deg, #6366f1, #8b5cf6)", color: "#fff",
          fontSize: 14, fontWeight: 600, cursor: "pointer", letterSpacing: "0.02em"
        }}>Sign In →</button>
        <p style={{ color: "#333", fontSize: 11, marginTop: 16 }}>Demo password: crm123</p>
      </div>
    </div>
  );

  return (
    <div style={{ minHeight: "100vh", background: "#080810", fontFamily: "'DM Sans', sans-serif", color: "#e0e0e8" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=DM+Sans:wght@300;400;500;600;700&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        input, textarea, select { font-family: inherit; }
        ::-webkit-scrollbar { width: 4px; } ::-webkit-scrollbar-track { background: #0e0e17; } ::-webkit-scrollbar-thumb { background: #2a2a3a; border-radius: 4px; }
        @keyframes fadeIn { from { opacity:0; transform:translateY(10px); } to { opacity:1; transform:translateY(0); } }
        @keyframes slideIn { from { opacity:0; transform:translateX(20px); } to { opacity:1; transform:translateX(0); } }
        .lead-row { animation: fadeIn 0.3s ease; transition: background 0.15s; }
        .lead-row:hover { background: #0e0e17 !important; }
        .btn-primary { transition: opacity 0.15s, transform 0.1s; }
        .btn-primary:hover { opacity: 0.88; transform: translateY(-1px); }
        .btn-primary:active { transform: translateY(0); }
        .filter-btn { transition: all 0.15s; cursor: pointer; }
        .filter-btn:hover { background: #1e1e2e !important; }
        .kanban-card { transition: transform 0.15s, box-shadow 0.15s; cursor: pointer; }
        .kanban-card:hover { transform: translateY(-2px); box-shadow: 0 8px 24px rgba(0,0,0,0.4) !important; }
      `}</style>

      <div style={{ borderBottom: "1px solid #1a1a28", padding: "0 28px", background: "#0a0a14" }}>
        <div style={{ maxWidth: 1100, margin: "0 auto", display: "flex", alignItems: "center", gap: 16, height: 60 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, flex: 1 }}>
            <div style={{ width: 32, height: 32, borderRadius: 9, background: "linear-gradient(135deg,#6366f1,#8b5cf6)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 15 }}>⚡</div>
            <span style={{ fontFamily: "'Instrument Serif', serif", fontSize: 18, color: "#f0f0f0", letterSpacing: "-0.01em" }}>LeadDesk</span>
            <span style={{ fontSize: 10, color: "#444", marginLeft: 4, padding: "2px 7px", border: "1px solid #2a2a3a", borderRadius: 20, letterSpacing: "0.05em", textTransform: "uppercase" }}>Mini CRM</span>
          </div>
          <div style={{ display: "flex", gap: 4 }}>
            {["list", "kanban"].map(v => (
              <button key={v} onClick={() => setView(v)} className="filter-btn" style={{
                padding: "5px 14px", borderRadius: 8, border: "none", fontSize: 12, fontWeight: 500,
                background: view === v ? "#1e1e30" : "transparent",
                color: view === v ? "#a78bfa" : "#555", cursor: "pointer",
                letterSpacing: "0.02em", textTransform: "capitalize"
              }}>{v === "list" ? "☰ List" : "⬛ Kanban"}</button>
            ))}
          </div>
          <button onClick={() => { setEditLead(null); setShowAddModal(true); }} className="btn-primary" style={{
            padding: "7px 16px", borderRadius: 10, border: "none",
            background: "linear-gradient(135deg, #6366f1, #8b5cf6)", color: "#fff",
            fontSize: 12, fontWeight: 600, cursor: "pointer", letterSpacing: "0.02em"
          }}>+ Add Lead</button>
          <button onClick={() => setAuthed(false)} style={{ background: "none", border: "none", color: "#444", cursor: "pointer", fontSize: 13 }}>Sign out</button>
        </div>
      </div>

      <div style={{ maxWidth: 1100, margin: "0 auto", padding: "24px 28px" }}>
        <div style={{ display: "flex", gap: 12, marginBottom: 24, flexWrap: "wrap" }}>
          <StatCard label="Total Leads" value={stats.total} color="#a78bfa" />
          <StatCard label="New" value={stats.new} color="#60a5fa" sublabel="Awaiting contact" />
          <StatCard label="Contacted" value={stats.contacted} color="#fb923c" sublabel="In conversation" />
          <StatCard label="Converted" value={stats.converted} color="#4ade80" sublabel={`${stats.total ? Math.round(stats.converted/stats.total*100) : 0}% rate`} />
        </div>

        <div style={{ display: "flex", gap: 10, marginBottom: 20, flexWrap: "wrap", alignItems: "center" }}>
          <input
            placeholder="🔍  Search by name or email…"
            value={search} onChange={e => setSearch(e.target.value)}
            style={{ padding: "9px 14px", borderRadius: 10, border: "1px solid #1e1e2e", background: "#0e0e17", color: "#e0e0e8", fontSize: 13, width: 240, outline: "none" }}
          />
          <div style={{ display: "flex", gap: 4, background: "#0e0e17", border: "1px solid #1e1e2e", borderRadius: 10, padding: 4 }}>
            {["all", "new", "contacted", "converted"].map(s => (
              <button key={s} onClick={() => setFilterStatus(s)} className="filter-btn" style={{
                padding: "5px 12px", borderRadius: 7, border: "none", fontSize: 11, fontWeight: 600,
                background: filterStatus === s ? "#1e1e30" : "transparent",
                color: filterStatus === s ? "#a78bfa" : "#555", cursor: "pointer",
                textTransform: "capitalize", letterSpacing: "0.04em"
              }}>{s === "all" ? "All" : STATUS_CONFIG[s].label}</button>
            ))}
          </div>
          <select value={filterSource} onChange={e => setFilterSource(e.target.value)} style={{
            padding: "9px 12px", borderRadius: 10, border: "1px solid #1e1e2e", background: "#0e0e17",
            color: filterSource === "all" ? "#555" : "#e0e0e8", fontSize: 12, cursor: "pointer", outline: "none"
          }}>
            <option value="all">All Sources</option>
            {SOURCES.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
          <span style={{ marginLeft: "auto", color: "#444", fontSize: 12 }}>{filtered.length} lead{filtered.length !== 1 ? "s" : ""}</span>
        </div>

        {view === "list" && (
          <div style={{ background: "#0a0a14", border: "1px solid #1a1a28", borderRadius: 16, overflow: "hidden" }}>
            <div style={{ display: "grid", gridTemplateColumns: "2fr 2fr 1fr 1.2fr auto", padding: "10px 20px", borderBottom: "1px solid #1a1a28", fontSize: 10, color: "#444", textTransform: "uppercase", letterSpacing: "0.08em", fontWeight: 600 }}>
              <span>Lead</span><span>Email / Source</span><span>Added</span><span>Status</span><span></span>
            </div>
            {filtered.length === 0 && (
              <div style={{ padding: "48px 20px", textAlign: "center", color: "#333", fontSize: 13 }}>No leads match your filters.</div>
            )}
            {filtered.map((lead, i) => (
              <div key={lead.id} className="lead-row" style={{
                display: "grid", gridTemplateColumns: "2fr 2fr 1fr 1.2fr auto",
                padding: "14px 20px", borderBottom: i < filtered.length - 1 ? "1px solid #111120" : "none",
                alignItems: "center", cursor: "pointer", background: "transparent"
              }} onClick={() => { setDetailLead(lead); setNewNote(lead.notes); }}>
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <Avatar name={lead.name} />
                  <span style={{ fontWeight: 500, fontSize: 14, color: "#f0f0f0" }}>{lead.name}</span>
                </div>
                <div>
                  <div style={{ fontSize: 13, color: "#8880aa" }}>{lead.email}</div>
                  <div style={{ fontSize: 11, color: "#3a3a55", marginTop: 2 }}>{lead.source}</div>
                </div>
                <div style={{ fontSize: 11, color: "#444" }}>{lead.createdAt}</div>
                <Badge status={lead.status} />
                <button onClick={e => { e.stopPropagation(); setEditLead(lead); setShowAddModal(true); }} style={{
                  background: "none", border: "none", color: "#444", cursor: "pointer", fontSize: 14, padding: "4px 8px"
                }}>✏️</button>
              </div>
            ))}
          </div>
        )}

        {view === "kanban" && (
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 16 }}>
            {["new", "contacted", "converted"].map(col => {
              const c = STATUS_CONFIG[col];
              const colLeads = filtered.filter(l => l.status === col);
              return (
                <div key={col} style={{ background: "#0a0a14", border: `1px solid #1a1a28`, borderRadius: 14, overflow: "hidden" }}>
                  <div style={{ padding: "14px 16px", borderBottom: "1px solid #1a1a28", display: "flex", alignItems: "center", gap: 8 }}>
                    <span style={{ width: 8, height: 8, borderRadius: "50%", background: c.dot, display: "inline-block" }} />
                    <span style={{ fontSize: 12, fontWeight: 700, color: c.color, letterSpacing: "0.06em", textTransform: "uppercase" }}>{c.label}</span>
                    <span style={{ marginLeft: "auto", fontSize: 12, color: "#444", background: "#111", padding: "2px 8px", borderRadius: 20 }}>{colLeads.length}</span>
                  </div>
                  <div style={{ padding: 10, display: "flex", flexDirection: "column", gap: 8, minHeight: 80 }}>
                    {colLeads.map(lead => (
                      <div key={lead.id} className="kanban-card" onClick={() => { setDetailLead(lead); setNewNote(lead.notes); }} style={{
                        background: "#0e0e17", border: "1px solid #1e1e2e", borderRadius: 10, padding: "12px 14px"
                      }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 9, marginBottom: 6 }}>
                          <Avatar name={lead.name} />
                          <div>
                            <div style={{ fontSize: 13, fontWeight: 600, color: "#f0f0f0" }}>{lead.name}</div>
                            <div style={{ fontSize: 10, color: "#555" }}>{lead.source}</div>
                          </div>
                        </div>
                        <div style={{ fontSize: 11, color: "#6655aa" }}>{lead.email}</div>
                        {lead.notes && <div style={{ fontSize: 11, color: "#444", marginTop: 6, borderTop: "1px solid #1a1a2a", paddingTop: 6, fontStyle: "italic" }}>"{lead.notes.slice(0, 60)}{lead.notes.length > 60 ? "…" : ""}"</div>}
                      </div>
                    ))}
                    {colLeads.length === 0 && <div style={{ textAlign: "center", padding: "20px 0", color: "#2a2a3a", fontSize: 12 }}>No leads here</div>}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {showAddModal && (
        <Modal onClose={() => { setShowAddModal(false); setEditLead(null); }}>
          <AddEditForm
            lead={editLead}
            onSave={(data) => {
              if (editLead) {
                setLeads(ls => ls.map(l => l.id === editLead.id ? { ...l, ...data } : l));
              } else {
                setLeads(ls => [...ls, { id: nextId++, createdAt: new Date().toISOString().slice(0,10), lastContact: null, notes: "", ...data }]);
              }
              setShowAddModal(false); setEditLead(null);
            }}
            onDelete={editLead ? () => { deleteLead(editLead.id); setShowAddModal(false); setEditLead(null); } : null}
            onClose={() => { setShowAddModal(false); setEditLead(null); }}
          />
        </Modal>
      )}

      {detailLead && (
        <Modal onClose={() => setDetailLead(null)}>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 20 }}>
              <Avatar name={detailLead.name} />
              <div style={{ flex: 1 }}>
                <h2 style={{ fontFamily: "'Instrument Serif', serif", fontSize: 22, color: "#f0f0f0" }}>{detailLead.name}</h2>
                <div style={{ fontSize: 13, color: "#6655aa" }}>{detailLead.email}</div>
              </div>
              <button onClick={() => setDetailLead(null)} style={{ background: "none", border: "none", color: "#444", cursor: "pointer", fontSize: 20, lineHeight: 1 }}>×</button>
            </div>
            <div style={{ display: "flex", gap: 8, marginBottom: 16, flexWrap: "wrap" }}>
              <span style={{ fontSize: 11, color: "#555", padding: "4px 10px", background: "#111", border: "1px solid #1a1a28", borderRadius: 20 }}>📍 {detailLead.source}</span>
              <span style={{ fontSize: 11, color: "#555", padding: "4px 10px", background: "#111", border: "1px solid #1a1a28", borderRadius: 20 }}>📅 Added {detailLead.createdAt}</span>
              {detailLead.lastContact && <span style={{ fontSize: 11, color: "#555", padding: "4px 10px", background: "#111", border: "1px solid #1a1a28", borderRadius: 20 }}>🤝 Last contact {detailLead.lastContact}</span>}
            </div>
            <div style={{ marginBottom: 20 }}>
              <p style={{ fontSize: 11, color: "#555", marginBottom: 8, textTransform: "uppercase", letterSpacing: "0.08em" }}>Status</p>
              <div style={{ display: "flex", gap: 6 }}>
                {["new", "contacted", "converted"].map(s => (
                  <button key={s} onClick={() => updateStatus(detailLead.id, s)} style={{
                    padding: "6px 14px", borderRadius: 8, border: `1px solid ${detailLead.status === s ? STATUS_CONFIG[s].color : "#2a2a3a"}`,
                    background: detailLead.status === s ? STATUS_CONFIG[s].bg : "transparent",
                    color: detailLead.status === s ? STATUS_CONFIG[s].color : "#555",
                    fontSize: 12, fontWeight: 600, cursor: "pointer", textTransform: "capitalize"
                  }}>{STATUS_CONFIG[s].label}</button>
                ))}
              </div>
            </div>
            <div>
              <p style={{ fontSize: 11, color: "#555", marginBottom: 8, textTransform: "uppercase", letterSpacing: "0.08em" }}>Notes & Follow-ups</p>
              <textarea
                value={newNote} onChange={e => setNewNote(e.target.value)}
                placeholder="Add notes, next steps, follow-up reminders…"
                rows={4}
                style={{ width: "100%", padding: "12px 14px", borderRadius: 10, border: "1px solid #2a2a3a", background: "#0e0e17", color: "#e0e0e8", fontSize: 13, resize: "vertical", outline: "none", lineHeight: 1.6 }}
              />
              <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
                <button onClick={() => saveNote(detailLead.id)} className="btn-primary" style={{
                  padding: "8px 18px", borderRadius: 9, border: "none",
                  background: "linear-gradient(135deg, #6366f1, #8b5cf6)", color: "#fff",
                  fontSize: 12, fontWeight: 600, cursor: "pointer"
                }}>Save Notes</button>
                <button onClick={() => { setEditLead(leads.find(l => l.id === detailLead.id)); setShowAddModal(true); setDetailLead(null); }} style={{
                  padding: "8px 18px", borderRadius: 9, border: "1px solid #2a2a3a",
                  background: "transparent", color: "#888", fontSize: 12, fontWeight: 600, cursor: "pointer"
                }}>Edit Lead</button>
                <button onClick={() => deleteLead(detailLead.id)} style={{
                  padding: "8px 14px", borderRadius: 9, border: "1px solid #3a1a1a",
                  background: "transparent", color: "#ef4444", fontSize: 12, cursor: "pointer", marginLeft: "auto"
                }}>Delete</button>
              </div>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}

function AddEditForm({ lead, onSave, onDelete, onClose }) {
  const [form, setForm] = useState({
    name: lead?.name || "",
    email: lead?.email || "",
    source: lead?.source || "Contact Form",
    status: lead?.status || "new",
    notes: lead?.notes || "",
  });
  const [errors, setErrors] = useState({});

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = "Name required";
    if (!form.email.trim() || !/\S+@\S+\.\S+/.test(form.email)) e.email = "Valid email required";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handle = (k, v) => setForm(f => ({ ...f, [k]: v }));

  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 22 }}>
        <h2 style={{ fontFamily: "'Instrument Serif', serif", fontSize: 22, color: "#f0f0f0" }}>{lead ? "Edit Lead" : "Add New Lead"}</h2>
        <button onClick={onClose} style={{ background: "none", border: "none", color: "#444", cursor: "pointer", fontSize: 20 }}>×</button>
      </div>
      {[
        { key: "name", label: "Full Name", type: "text", placeholder: "Jane Smith" },
        { key: "email", label: "Email Address", type: "email", placeholder: "jane@company.com" },
      ].map(f => (
        <div key={f.key} style={{ marginBottom: 14 }}>
          <label style={{ display: "block", fontSize: 11, color: "#666", marginBottom: 5, textTransform: "uppercase", letterSpacing: "0.07em" }}>{f.label}</label>
          <input type={f.type} value={form[f.key]} placeholder={f.placeholder}
            onChange={e => handle(f.key, e.target.value)}
            style={{ width: "100%", padding: "10px 14px", borderRadius: 9, border: `1px solid ${errors[f.key] ? "#ef4444" : "#2a2a3a"}`, background: "#0e0e17", color: "#f0f0f0", fontSize: 13, outline: "none" }}
          />
          {errors[f.key] && <p style={{ color: "#ef4444", fontSize: 11, marginTop: 4 }}>{errors[f.key]}</p>}
        </div>
      ))}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginBottom: 14 }}>
        <div>
          <label style={{ display: "block", fontSize: 11, color: "#666", marginBottom: 5, textTransform: "uppercase", letterSpacing: "0.07em" }}>Source</label>
          <select value={form.source} onChange={e => handle("source", e.target.value)} style={{ width: "100%", padding: "10px 12px", borderRadius: 9, border: "1px solid #2a2a3a", background: "#0e0e17", color: "#f0f0f0", fontSize: 13, outline: "none" }}>
            {SOURCES.map(s => <option key={s}>{s}</option>)}
          </select>
        </div>
        <div>
          <label style={{ display: "block", fontSize: 11, color: "#666", marginBottom: 5, textTransform: "uppercase", letterSpacing: "0.07em" }}>Status</label>
          <select value={form.status} onChange={e => handle("status", e.target.value)} style={{ width: "100%", padding: "10px 12px", borderRadius: 9, border: "1px solid #2a2a3a", background: "#0e0e17", color: "#f0f0f0", fontSize: 13, outline: "none" }}>
            {Object.entries(STATUS_CONFIG).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
          </select>
        </div>
      </div>
      <div style={{ marginBottom: 20 }}>
        <label style={{ display: "block", fontSize: 11, color: "#666", marginBottom: 5, textTransform: "uppercase", letterSpacing: "0.07em" }}>Notes</label>
        <textarea value={form.notes} onChange={e => handle("notes", e.target.value)} rows={3} placeholder="Initial notes, context, follow-up reminders…"
          style={{ width: "100%", padding: "10px 14px", borderRadius: 9, border: "1px solid #2a2a3a", background: "#0e0e17", color: "#f0f0f0", fontSize: 13, resize: "vertical", outline: "none" }} />
      </div>
      <div style={{ display: "flex", gap: 8 }}>
        <button onClick={() => validate() && onSave(form)} className="btn-primary" style={{
          flex: 1, padding: "11px", borderRadius: 10, border: "none",
          background: "linear-gradient(135deg, #6366f1, #8b5cf6)", color: "#fff",
          fontSize: 13, fontWeight: 600, cursor: "pointer"
        }}>{lead ? "Save Changes" : "Add Lead"}</button>
        {onDelete && (
          <button onClick={onDelete} style={{
            padding: "11px 16px", borderRadius: 10, border: "1px solid #3a1a1a",
            background: "transparent", color: "#ef4444", fontSize: 13, cursor: "pointer"
          }}>Delete</button>
        )}
      </div>
    </div>
  );
}
