import { useState, useEffect } from "react";

const CATEGORIES = [
  { id: "fruits", label: "Fruits & Légumes", emoji: "🍎", color: "#16a34a" },
  { id: "viande", label: "Viande & Poisson", emoji: "🥩", color: "#dc2626" },
  { id: "frais", label: "Produits frais", emoji: "🧀", color: "#d97706" },
  { id: "epicerie", label: "Épicerie", emoji: "🛒", color: "#2563eb" },
  { id: "boissons", label: "Boissons", emoji: "🥤", color: "#7c3aed" },
  { id: "autre", label: "Autre", emoji: "📦", color: "#64748b" },
];

function generateCode() {
  return Math.random().toString(36).substring(2, 8).toUpperCase();
}

const S = {
  page: { background: "#ffffff", minHeight: "100vh", fontFamily: "'Inter', system-ui, sans-serif", color: "#0f172a" },
  topbar: { borderBottom: "1px solid #e2e8f0", padding: "14px 20px", display: "flex", alignItems: "center", justifyContent: "space-between", background: "#fff" },
  logo: { fontWeight: 700, fontSize: 15, letterSpacing: "-0.3px", color: "#0f172a", display: "flex", alignItems: "center", gap: 8 },
  logoDot: { width: 8, height: 8, borderRadius: "50%", background: "#2563eb" },
  pill: { fontSize: 11, fontWeight: 500, padding: "3px 10px", borderRadius: 20, border: "1px solid #e2e8f0", color: "#64748b", background: "#f8fafc" },
  card: { background: "#fff", border: "1px solid #e2e8f0", borderRadius: 12, padding: "20px 20px" },
  input: { width: "100%", border: "1px solid #e2e8f0", borderRadius: 8, padding: "10px 14px", fontSize: 13, outline: "none", color: "#0f172a", background: "#fff", boxSizing: "border-box" },
  btnPrimary: { background: "#2563eb", color: "#fff", border: "none", borderRadius: 8, padding: "10px 18px", fontSize: 13, fontWeight: 600, cursor: "pointer", display: "flex", alignItems: "center", gap: 6 },
  btnGhost: { background: "#f1f5f9", color: "#334155", border: "1px solid #e2e8f0", borderRadius: 8, padding: "10px 18px", fontSize: 13, fontWeight: 500, cursor: "pointer" },
  btnDanger: { background: "transparent", color: "#ef4444", border: "none", cursor: "pointer", padding: "4px 8px", borderRadius: 6, fontSize: 12 },
  label: { fontSize: 11, fontWeight: 600, color: "#64748b", letterSpacing: "0.06em", textTransform: "uppercase", marginBottom: 6, display: "block" },
  section: { padding: "0 20px", marginTop: 20 },
  divider: { height: 1, background: "#f1f5f9", margin: "0" },
  tag: (color) => ({ fontSize: 11, fontWeight: 500, padding: "2px 8px", borderRadius: 4, background: color + "14", color, border: `1px solid ${color}28` }),
  listItem: (done) => ({ display: "flex", alignItems: "center", gap: 12, padding: "12px 16px", borderRadius: 10, border: "1px solid #e2e8f0", marginBottom: 6, background: done ? "#f8fafc" : "#fff", transition: "all 0.15s" }),
  check: (done) => ({ width: 18, height: 18, borderRadius: "50%", border: `1.5px solid ${done ? "#2563eb" : "#cbd5e1"}`, background: done ? "#2563eb" : "transparent", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", flexShrink: 0, transition: "all 0.15s" }),
};

export default function App() {
  const [screen, setScreen] = useState("home");
  const [userName, setUserName] = useState("");
  const [nameInput, setNameInput] = useState("");
  const [myLists, setMyLists] = useState([]);
  const [activeList, setActiveList] = useState(null);
  const [items, setItems] = useState([]);
  const [members, setMembers] = useState([]);
  const [text, setText] = useState("");
  const [qty, setQty] = useState("1");
  const [cat, setCat] = useState("epicerie");
  const [filter, setFilter] = useState("all");
  const [newListName, setNewListName] = useState("");
  const [joinCode, setJoinCode] = useState("");
  const [joinError, setJoinError] = useState("");
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const r = await window.storage.get("user-data");
        if (r?.value) { 
          const d = JSON.parse(r.value); 
          setUserName(d.name || ""); 
          setMyLists(d.lists || []); 
        }
      } catch {}
    };
    load();
  }, []);

  const saveUser = async (name, lists) => {
    try { await window.storage.set("user-data", JSON.stringify({ name, lists })); } catch {}
  };

  const loadList = async (code) => {
    setLoading(true);
    try {
      const r = await window.storage.get("list-" + code, true);
      if (r?.value) { const d = JSON.parse(r.value); setItems(d.items || []); setMembers(d.members || []); }
      else { setItems([]); setMembers([]); }
    } catch {}
    setLoading(false);
  };

  const saveList = async (code, newItems, newMembers) => {
    try { await window.storage.set("list-" + code, JSON.stringify({ items: newItems, members: newMembers }), true); } catch {}
  };

  const openList = async (listObj) => {
    setActiveList(listObj);
    await loadList(listObj.code);
    try {
      const r = await window.storage.get("list-" + listObj.code, true).catch(() => null);
      const data = r?.value ? JSON.parse(r.value) : { items: [], members: [] };
      if (!data.members?.includes(userName)) {
        const nm = [...(data.members || []), userName];
        await saveList(listObj.code, data.items || [], nm);
        setMembers(nm);
      } else setMembers(data.members || []);
    } catch {}
    setScreen("list");
  };

  useEffect(() => {
    if (screen !== "list" || !activeList) return;
    const interval = setInterval(() => loadList(activeList.code), 5000);
    return () => clearInterval(interval);
  }, [screen, activeList]);

  // 🛠️ FIX 1 : On change d'écran correctement et on capture les erreurs de sauvegarde
  const handleSetName = async () => {
    if (!nameInput.trim()) return;
    const cleanName = nameInput.trim();
    setUserName(cleanName);
    
    try {
      await saveUser(cleanName, myLists);
    } catch (e) {
      console.error("Erreur de sauvegarde", e);
    }
    
    setScreen("home");
  };

  const createList = async () => {
    if (!newListName.trim()) return;
    const code = generateCode();
    const listObj = { code, name: newListName.trim() };
    const newLists = [...myLists, listObj];
    setMyLists(newLists);
    await saveUser(userName, newLists);
    await saveList(code, [], [userName]);
    setNewListName("");
    openList(listObj);
  };

  const joinList = async () => {
    const code = joinCode.trim().toUpperCase();
    if (!code) return;
    try {
      const r = await window.storage.get("list-" + code, true);
      if (!r?.value) { setJoinError("Code introuvable. Vérifie et réessaie."); return; }
      const data = JSON.parse(r.value);
      const listObj = { code, name: "Liste partagée" };
      const newLists = [...myLists.filter(l => l.code !== code), listObj];
      setMyLists(newLists);
      await saveUser(userName, newLists);
      const nm = data.members?.includes(userName) ? data.members : [...(data.members || []), userName];
      await saveList(code, data.items || [], nm);
      setJoinCode(""); setJoinError("");
      openList(listObj);
    } catch { setJoinError("Erreur. Réessaie."); }
  };

  const addItem = async () => {
    if (!text.trim() || !activeList) return;
    const newItem = { id: Date.now(), text: text.trim(), qty: qty || "1", cat, done: false, addedBy: userName, addedAt: new Date().toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }) };
    const newItems = [newItem, ...items];
    setItems(newItems);
    await saveList(activeList.code, newItems, members);
    setText(""); setQty("1");
  };

  const toggleDone = async (id) => {
    const newItems = items.map(i => i.id === id ? { ...i, done: !i.done } : i);
    setItems(newItems);
    await saveList(activeList.code, newItems, members);
  };

  const deleteItem = async (id) => {
    const newItems = items.filter(i => i.id !== id);
    setItems(newItems);
    await saveList(activeList.code, newItems, members);
  };

  const clearDone = async () => {
    const newItems = items.filter(i => !i.done);
    setItems(newItems);
    await saveList(activeList.code, newItems, members);
  };

  const removeList = async (code) => {
    const newLists = myLists.filter(l => l.code !== code);
    setMyLists(newLists);
    await saveUser(userName, newLists);
  };

  const copyCode = () => {
    if (activeList) { navigator.clipboard.writeText(activeList.code).catch(() => {}); setCopied(true); setTimeout(() => setCopied(false), 2000); }
  };

  const filtered = filter === "all" ? items : filter === "done" ? items.filter(i => i.done) : items.filter(i => !i.done);
  const doneCount = items.filter(i => i.done).length;
  const catInfo = (id) => CATEGORIES.find(c => c.id === id) || CATEGORIES[5];

  // ─── Name screen ───
  if (!userName) return (
    <div style={{ ...S.page, display: "flex", alignItems: "center", justifyContent: "center", padding: 24 }}>
      <div style={{ width: "100%", maxWidth: 360 }}>
        <div style={{ marginBottom: 32 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
            <div style={S.logoDot} />
            <span style={{ fontWeight: 700, fontSize: 14, color: "#64748b" }}>PHOEBE</span>
          </div>
          <h1 style={{ fontSize: 26, fontWeight: 700, letterSpacing: "-0.5px", margin: "0 0 6px" }}>Bienvenue</h1>
          <p style={{ color: "#64748b", fontSize: 14, margin: 0 }}>Listes de courses partagées en temps réel.</p>
        </div>
        <div style={S.card}>
          <label style={S.label}>Ton prénom</label>
          <input style={S.input} value={nameInput} onChange={e => setNameInput(e.target.value)} onKeyDown={e => e.key === "Enter" && handleSetName()} placeholder="ex: Gabin" autoFocus />
          <button onClick={handleSetName} style={{ ...S.btnPrimary, width: "100%", justifyContent: "center", marginTop: 12, opacity: nameInput.trim() ? 1 : 0.4 }}>
            Continuer →
          </button>
        </div>
      </div>
    </div>
  );

  // ─── Home screen ───
  if (screen === "home") return (
    <div style={S.page}>
      <div style={S.topbar}>
        {/* 🛠️ FIX 2 : Remplacement de <PHOEBE> par du texte pour éviter le crash */}
        <div style={S.logo}><div style={S.logoDot} /> PHOEBE</div>
        <div style={S.pill}>{userName}</div>
      </div>

      <div style={{ padding: "24px 20px 16px" }}>
        <h2 style={{ fontSize: 20, fontWeight: 700, letterSpacing: "-0.3px", margin: "0 0 4px" }}>Mes listes</h2>
        <p style={{ color: "#94a3b8", fontSize: 13, margin: 0 }}>{myLists.length} liste{myLists.length !== 1 ? "s" : ""} · synchronisé en temps réel</p>
      </div>

      <div style={{ padding: "0 20px 20px", display: "flex", gap: 8 }}>
        <button onClick={() => setScreen("create")} style={S.btnPrimary}>+ Nouvelle liste</button>
        <button onClick={() => setScreen("join")} style={S.btnGhost}>🔗 Rejoindre</button>
      </div>

      <div style={S.divider} />

      <div style={{ padding: "16px 20px" }}>
        {myLists.length === 0 ? (
          <div style={{ textAlign: "center", padding: "48px 0", color: "#94a3b8" }}>
            <div style={{ fontSize: 36, marginBottom: 12 }}>📋</div>
            <div style={{ fontSize: 14, fontWeight: 500 }}>Aucune liste</div>
            <div style={{ fontSize: 13, marginTop: 4 }}>Crée une liste ou rejoins celle d'un proche</div>
          </div>
        ) : myLists.map(l => (
          <div key={l.code} onClick={() => openList(l)} style={{ display: "flex", alignItems: "center", gap: 14, padding: "14px 16px", border: "1px solid #e2e8f0", borderRadius: 10, marginBottom: 8, cursor: "pointer", background: "#fafafa" }}>
            <div style={{ width: 36, height: 36, borderRadius: 8, background: "#eff6ff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 }}>🛒</div>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 600, fontSize: 14 }}>{l.name}</div>
              <div style={{ fontSize: 11, color: "#94a3b8", fontFamily: "monospace", marginTop: 2 }}>CODE : {l.code}</div>
            </div>
            <button onClick={e => { e.stopPropagation(); removeList(l.code); }} style={S.btnDanger}>✕</button>
            <span style={{ color: "#cbd5e1", fontSize: 16 }}>›</span>
          </div>
        ))}
      </div>
    </div>
  );

  // ─── Create screen ───
  if (screen === "create") return (
    <div style={S.page}>
      <div style={S.topbar}>
        <button onClick={() => setScreen("home")} style={{ background: "none", border: "none", cursor: "pointer", color: "#64748b", fontSize: 13, display: "flex", alignItems: "center", gap: 4 }}>← Retour</button>
      </div>
      <div style={{ padding: "32px 20px" }}>
        <h2 style={{ fontSize: 20, fontWeight: 700, letterSpacing: "-0.3px", margin: "0 0 6px" }}>Nouvelle liste</h2>
        <p style={{ color: "#64748b", fontSize: 13, margin: "0 0 28px" }}>Un code unique sera généré pour inviter des membres.</p>
        <div style={S.card}>
          <label style={S.label}>Nom de la liste</label>
          <input style={S.input} value={newListName} onChange={e => setNewListName(e.target.value)} onKeyDown={e => e.key === "Enter" && createList()} placeholder="ex: Courses semaine, Famille..." autoFocus />
          <button onClick={createList} style={{ ...S.btnPrimary, width: "100%", justifyContent: "center", marginTop: 14, opacity: newListName.trim() ? 1 : 0.4 }}>
            Créer →
          </button>
        </div>
      </div>
    </div>
  );

  // ─── Join screen ───
  if (screen === "join") return (
    <div style={S.page}>
      <div style={S.topbar}>
        <button onClick={() => setScreen("home")} style={{ background: "none", border: "none", cursor: "pointer", color: "#64748b", fontSize: 13 }}>← Retour</button>
      </div>
      <div style={{ padding: "32px 20px" }}>
        <h2 style={{ fontSize: 20, fontWeight: 700, letterSpacing: "-0.3px", margin: "0 0 6px" }}>Rejoindre une liste</h2>
        <p style={{ color: "#64748b", fontSize: 13, margin: "0 0 28px" }}>Entre le code partagé par un proche.</p>
        <div style={S.card}>
          <label style={S.label}>Code d'accès</label>
          <input style={{ ...S.input, textAlign: "center", fontFamily: "monospace", fontSize: 22, letterSpacing: 8, fontWeight: 700 }}
            value={joinCode} onChange={e => { setJoinCode(e.target.value.toUpperCase()); setJoinError(""); }}
            onKeyDown={e => e.key === "Enter" && joinList()} placeholder="XXXXXX" maxLength={6} autoFocus />
          {joinError && <div style={{ color: "#ef4444", fontSize: 12, marginTop: 8 }}>{joinError}</div>}
          <button onClick={joinList} style={{ ...S.btnPrimary, width: "100%", justifyContent: "center", marginTop: 14, opacity: joinCode.trim() ? 1 : 0.4 }}>
            Rejoindre →
          </button>
        </div>
      </div>
    </div>
  );

  // ─── List screen ───
  return (
    <div style={S.page}>
      {/* Header */}
      <div style={{ ...S.topbar, flexDirection: "column", alignItems: "flex-start", gap: 8 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", width: "100%" }}>
          <button onClick={() => { setScreen("home"); setActiveList(null); }} style={{ background: "none", border: "none", cursor: "pointer", color: "#64748b", fontSize: 13 }}>← Retour</button>
          <button onClick={copyCode} style={{ display: "flex", alignItems: "center", gap: 6, background: "#f1f5f9", border: "1px solid #e2e8f0", borderRadius: 6, padding: "4px 10px", cursor: "pointer" }}>
            <span style={{ fontFamily: "monospace", fontSize: 13, fontWeight: 700, color: "#2563eb" }}>{activeList?.code}</span>
            <span style={{ fontSize: 11, color: "#94a3b8" }}>{copied ? "✓ copié" : "copier"}</span>
          </button>
        </div>
        <div>
          <div style={{ fontWeight: 700, fontSize: 16, letterSpacing: "-0.3px" }}>{activeList?.name}</div>
          <div style={{ fontSize: 12, color: "#94a3b8", marginTop: 2 }}>
            {members.join(", ")} · {doneCount}/{items.length} faits
          </div>
        </div>
      </div>

      {/* Add item */}
      <div style={{ padding: "14px 20px", borderBottom: "1px solid #f1f5f9", background: "#fafafa" }}>
        <div style={{ display: "flex", gap: 8, marginBottom: 8 }}>
          <input style={{ ...S.input, flex: 1 }} value={text} onChange={e => setText(e.target.value)} onKeyDown={e => e.key === "Enter" && addItem()} placeholder="Ajouter un article..." />
          <input style={{ ...S.input, width: 54, textAlign: "center" }} value={qty} onChange={e => setQty(e.target.value)} placeholder="Qté" />
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <select style={{ ...S.input, flex: 1, fontSize: 12 }} value={cat} onChange={e => setCat(e.target.value)}>
            {CATEGORIES.map(c => <option key={c.id} value={c.id}>{c.emoji} {c.label}</option>)}
          </select>
          <button onClick={addItem} disabled={!text.trim()} style={{ ...S.btnPrimary, opacity: text.trim() ? 1 : 0.4 }}>Ajouter</button>
        </div>
      </div>

      {/* Filters */}
      <div style={{ display: "flex", gap: 6, padding: "10px 20px", borderBottom: "1px solid #f1f5f9", alignItems: "center" }}>
        {[["all", "Tout"], ["todo", "À faire"], ["done", "Faits"]].map(([val, label]) => (
          <button key={val} onClick={() => setFilter(val)} style={{ fontSize: 12, fontWeight: 500, padding: "4px 12px", borderRadius: 20, border: `1px solid ${filter === val ? "#2563eb" : "#e2e8f0"}`, background: filter === val ? "#2563eb" : "#fff", color: filter === val ? "#fff" : "#64748b", cursor: "pointer" }}>
            {label}
          </button>
        ))}
        {doneCount > 0 && (
          <button onClick={clearDone} style={{ marginLeft: "auto", fontSize: 12, color: "#ef4444", background: "none", border: "none", cursor: "pointer" }}>
            Effacer faits
          </button>
        )}
      </div>

      {/* Items */}
      <div style={{ flex: 1, overflowY: "auto", padding: "14px 20px" }}>
        {loading ? (
          <div style={{ textAlign: "center", color: "#94a3b8", fontSize: 13, marginTop: 48 }}>Chargement...</div>
        ) : filtered.length === 0 ? (
          <div style={{ textAlign: "center", color: "#94a3b8", marginTop: 48 }}>
            <div style={{ fontSize: 32, marginBottom: 10 }}>🛍️</div>
            <div style={{ fontSize: 14 }}>{filter === "done" ? "Aucun article coché" : "Liste vide — ajoute quelque chose !"}</div>
          </div>
        ) : filtered.map(item => {
          const c = catInfo(item.cat);
          return (
            <div key={item.id} style={S.listItem(item.done)}>
              <div onClick={() => toggleDone(item.id)} style={S.check(item.done)}>
                {item.done && <svg width="10" height="10" viewBox="0 0 12 12" fill="none"><path d="M2 6l3 3 5-5" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <span style={{ fontSize: 14, fontWeight: 500, color: item.done ? "#94a3b8" : "#0f172a", textDecoration: item.done ? "line-through" : "none" }}>{item.text}</span>
                  {item.qty !== "1" && <span style={{ fontSize: 11, color: "#64748b", background: "#f1f5f9", border: "1px solid #e2e8f0", borderRadius: 4, padding: "1px 6px" }}>×{item.qty}</span>}
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 4 }}>
                  <span style={S.tag(c.color)}>{c.emoji} {c.label}</span>
                  {item.addedBy && <span style={{ fontSize: 11, color: "#cbd5e1" }}>{item.addedBy} · {item.addedAt}</span>}
                </div>
              </div>
              <button onClick={() => deleteItem(item.id)} style={{ background: "none", border: "none", cursor: "pointer", color: "#cbd5e1", fontSize: 16, padding: "0 4px" }}>✕</button>
            </div>
          );
        })}
      </div>

      {/* Progress */}
      {items.length > 0 && (
        <div style={{ padding: "12px 20px 16px", borderTop: "1px solid #f1f5f9" }}>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: "#94a3b8", marginBottom: 6 }}>
            <span>Progression</span><span>{Math.round((doneCount / items.length) * 100)}%</span>
          </div>
          <div style={{ height: 4, background: "#f1f5f9", borderRadius: 99 }}>
            <div style={{ height: "100%", borderRadius: 99, background: "linear-gradient(90deg, #2563eb, #22c55e)", width: `${(doneCount / items.length) * 100}%`, transition: "width 0.4s" }} />
          </div>
        </div>
      )}
    </div>
  );
}