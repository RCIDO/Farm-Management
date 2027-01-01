import React, { useState, useEffect, useMemo } from "react";
import {
  Home, Briefcase, CalendarDays, CloudSun, Sprout, Wallet, MapPin,
  Plus, AlertTriangle, Printer, Trash2, TrendingUp, TrendingDown,
  Droplets, Wind, Thermometer, Globe, RefreshCw, Copy, Check, User
} from "lucide-react";

const KEY = "koroshopro_v3";
const LOCS = [
  { name: "Dodoma (Kongwa)", lat: -6.2, lon: 36.4167 },
  { name: "Mtwara (Masasi / Newala)", lat: -10.7167, lon: 38.8 },
  { name: "Lindi (Nachingwea)", lat: -10.3725, lon: 38.7625 },
  { name: "Pwani (Kibaha / Rufiji)", lat: -6.7667, lon: 38.9167 },
];

const DEFAULT_TASKS = [
  { id: "1", month: "Jan - Feb", title: "Usafi & Kupogoa", budget: 250000, actual: 0, status: "Haijaanza" },
  { id: "2", month: "Jul - Ago", title: "Kupulizia dawa ya bweni (Mildew)", budget: 450000, actual: 0, status: "Haijaanza" },
  { id: "3", month: "Okt - Des", title: "Kuvuna, kuanika & kuuza AMCOS", budget: 400000, actual: 0, status: "Haijaanza" },
];

const fmt = (n) =>
  new Intl.NumberFormat("sw-TZ", { style: "currency", currency: "TZS", maximumFractionDigits: 0 }).format(Number(n) || 0);

export default function App() {
  const [data, setData] = useState(() => {
    try {
      const s = localStorage.getItem(KEY);
      if (s) return JSON.parse(s);
    } catch {}
    return {
      lang: "sw",
      farm: { name: "Shamba la Korosho", loc: LOCS[0].name, lat: LOCS[0].lat, lon: LOCS[0].lon, acres: 10, trees: 400, variety: "AC4 / AZA2" },
      tasks: DEFAULT_TASKS,
      logs: [],
      tx: [],
    };
  });

  const [tab, setTab] = useState("home");
  const [weather, setWeather] = useState(null);
  const [copied, setCopied] = useState(false);
  const [taskForm, setTaskForm] = useState({ month: "Julai", title: "", budget: "" });
  const [logNote, setLogNote] = useState("");
  const [txForm, setTxForm] = useState({ type: "expense", label: "", amount: "", kg: "", price: "" });

  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(data)); } catch {}
  }, [data]);

  const loadWeather = async (lat = data.farm.lat, lon = data.farm.lon) => {
    try {
      const r = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,precipitation,wind_speed_10m&timezone=auto`);
      if (r.ok) setWeather(await r.json());
    } catch {}
  };

  useEffect(() => { loadWeather(data.farm.lat, data.farm.lon); }, [data.farm.lat, data.farm.lon]);

  const finance = useMemo(() => {
    const taskCost = data.tasks.reduce((a, t) => a + (Number(t.actual) || 0), 0);
    const exp = data.tx.filter((x) => x.type === "expense").reduce((a, x) => a + x.amount, 0) + taskCost;
    const sales = data.tx.filter((x) => x.type === "sale").reduce((a, x) => a + x.amount, 0);
    const kg = data.tx.filter((x) => x.type === "sale").reduce((a, x) => a + (x.kg || 0), 0);
    return { exp, sales, kg, profit: sales - exp };
  }, [data.tx, data.tasks]);

  const doneCount = data.tasks.filter((t) => t.status === "Imekamilika").length;
  const sw = data.lang === "sw";

  const reportText = `RIPOTI YA MENEJA — ${data.farm.name}\nEneo: ${data.farm.loc} | ${data.farm.acres} Ekari (${data.farm.trees} miti)\nRatiba: ${doneCount}/${data.tasks.length}\nGharama: ${fmt(finance.exp)}\nMauzo: ${fmt(finance.sales)} (${finance.kg} kg)\nFaida/Hasara: ${fmt(finance.profit)}`;

  const nav = [
    { id: "home", label: sw ? "Nyumbani" : "Home", icon: Home },
    { id: "manager", label: sw ? "Meneja" : "Manager", icon: Briefcase },
    { id: "tasks", label: sw ? "Ratiba" : "Tasks", icon: CalendarDays },
    { id: "weather", label: sw ? "Hewa" : "Weather", icon: CloudSun },
    { id: "logs", label: sw ? "Ukuaji" : "Growth", icon: Sprout },
    { id: "finance", label: sw ? "Fedha" : "Finance", icon: Wallet },
    { id: "farm", label: sw ? "Shamba" : "Farm", icon: MapPin },
  ];

  const S = {
    page: { minHeight: "100vh", background: "#f4f7f2", color: "#1f2937", paddingBottom: 86, fontFamily: "system-ui, sans-serif" },
    header: { position: "sticky", top: 0, zIndex: 20, background: "#fff", borderBottom: "1px solid #d8e5d3", padding: "12px 16px", display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 },
    wrap: { maxWidth: 960, margin: "0 auto", padding: 16, display: "flex", flexDirection: "column", gap: 12 },
    card: { background: "#fff", border: "1.5px solid #d8e5d3", borderRadius: 18, padding: 14 },
    greenCard: { background: "#4c8c38", color: "#fff", borderRadius: 18, padding: 14 },
    btn: { background: "#4c8c38", color: "#fff", border: "none", borderRadius: 999, padding: "9px 14px", fontWeight: 700, fontSize: 12.5, cursor: "pointer", display: "inline-flex", alignItems: "center", gap: 6 },
    pill: { background: "#eef6eb", color: "#3a6e29", border: "1px solid #d8e5d3", borderRadius: 999, padding: "7px 11px", fontWeight: 700, fontSize: 12, cursor: "pointer", display: "inline-flex", alignItems: "center", gap: 5 },
    input: { width: "100%", border: "1.5px solid #d8e5d3", borderRadius: 12, padding: "10px 12px", fontSize: 13.5, background: "#fff", boxSizing: "border-box" },
    grid2: { display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 10 },
    dock: { position: "fixed", bottom: 0, left: 0, right: 0, background: "#4c8c38", display: "flex", justifyContent: "space-around", padding: "8px 4px 12px", borderTopLeftRadius: 22, borderTopRightRadius: 22, zIndex: 30 },
  };

  return (
    <div style={S.page}>
      <header style={S.header}>
        <div>
          <div style={{ fontSize: 11, color: "#6b7280" }}>{sw ? "Karibu, Msimamizi" : "Welcome"}</div>
          <div style={{ fontSize: 18, fontWeight: 900, color: "#4c8c38" }}>KoroshoPro OS</div>
        </div>
        <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
          <button style={S.btn} onClick={() => setTab("manager")}><Briefcase size={14} /> {sw ? "Meneja" : "Manager"}</button>
          <button style={S.pill} onClick={() => window.print()}><Printer size={14} /></button>
          <button style={S.pill} onClick={() => setData((p) => ({ ...p, lang: p.lang === "sw" ? "en" : "sw" }))}><Globe size={14} /> {sw ? "EN" : "SW"}</button>
          <button style={{ ...S.btn, padding: 8 }} onClick={() => setTab("farm")}><User size={15} /></button>
        </div>
      </header>

      <main style={S.wrap}>
        {tab === "home" && (
          <>
            <div style={{ ...S.card, background: "linear-gradient(180deg,#cce8f4,#e7f5e1)" }}>
              <div style={{ fontWeight: 900, fontSize: 16, color: "#2f5d20" }}>{data.farm.name}</div>
              <div style={{ fontSize: 12.5, color: "#374151" }}>{data.farm.loc} • {data.farm.acres} Ekari • {data.farm.trees} Miti</div>
            </div>
            <div style={S.grid2}>
              <div style={S.card}><div style={{ fontSize: 12, color: "#6b7280" }}>Gharama</div><div style={{ fontWeight: 900, fontSize: 17, color: "#b91c1c" }}>{fmt(finance.exp)}</div></div>
              <div style={S.greenCard}><div style={{ fontSize: 12, opacity: 0.9 }}>Mauzo ({finance.kg} kg)</div><div style={{ fontWeight: 900, fontSize: 17 }}>{fmt(finance.sales)}</div></div>
            </div>
            <div style={S.card}>
              <div style={{ fontWeight: 800 }}>Faida / Hasara: <span style={{ color: finance.profit >= 0 ? "#4c8c38" : "#dc2626" }}>{fmt(finance.profit)}</span></div>
              <div style={{ fontSize: 12.5, color: "#6b7280", marginTop: 4 }}>Ratiba: {doneCount}/{data.tasks.length} zimekamilika</div>
            </div>
          </>
        )}

        {tab === "manager" && (
          <div style={S.card}>
            <div style={{ fontWeight: 900, fontSize: 16, color: "#3a6e29", marginBottom: 8 }}>Paneli ya Meneja</div>
            <pre style={{ background: "#f4f7f2", padding: 12, borderRadius: 12, fontSize: 12.5, whiteSpace: "pre-wrap", fontFamily: "inherit" }}>{reportText}</pre>
            <button style={{ ...S.btn, marginTop: 10 }} onClick={async () => { try { await navigator.clipboard.writeText(reportText); setCopied(true); setTimeout(() => setCopied(false), 1800); } catch {} }}>
              {copied ? <Check size={15} /> : <Copy size={15} />} {copied ? "Imenakiliwa" : "Nakili Ripoti"}
            </button>
          </div>
        )}

        {tab === "tasks" && (
          <>
            <form style={S.card} onSubmit={(e) => {
              e.preventDefault();
              if (!taskForm.title.trim()) return;
              setData((p) => ({ ...p, tasks: [...p.tasks, { id: String(Date.now()), month: taskForm.month, title: taskForm.title, budget: Number(taskForm.budget) || 0, actual: 0, status: "Haijaanza" }] }));
              setTaskForm({ month: "Julai", title: "", budget: "" });
            }}>
              <div style={{ display: "grid", gap: 8 }}>
                <input style={S.input} placeholder="Mwezi" value={taskForm.month} onChange={(e) => setTaskForm({ ...taskForm, month: e.target.value })} />
                <input style={S.input} placeholder="Shughuli..." value={taskForm.title} onChange={(e) => setTaskForm({ ...taskForm, title: e.target.value })} required />
                <input style={S.input} type="number" placeholder="Bajeti (TZS)" value={taskForm.budget} onChange={(e) => setTaskForm({ ...taskForm, budget: e.target.value })} />
                <button style={S.btn} type="submit"><Plus size={15} /> Hifadhi Shughuli</button>
              </div>
            </form>
            {data.tasks.map((t) => (
              <div key={t.id} style={S.card}>
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <strong>{t.month}: {t.title}</strong>
                  <button style={S.pill} onClick={() => setData((p) => ({ ...p, tasks: p.tasks.filter((x) => x.id !== t.id) }))}><Trash2 size={14} /></button>
                </div>
                <div style={{ ...S.grid2, marginTop: 8 }}>
                  <select style={S.input} value={t.status} onChange={(e) => setData((p) => ({ ...p, tasks: p.tasks.map((x) => x.id === t.id ? { ...x, status: e.target.value } : x) }))}>
                    <option>Haijaanza</option><option>Inaendelea</option><option>Imekamilika</option>
                  </select>
                  <input style={S.input} type="number" placeholder="Gharama halisi" value={t.actual || ""} onChange={(e) => setData((p) => ({ ...p, tasks: p.tasks.map((x) => x.id === t.id ? { ...x, actual: Number(e.target.value) || 0 } : x) }))} />
                </div>
              </div>
            ))}
          </>
        )}

        {tab === "weather" && (
          <div style={S.card}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
              <strong>{data.farm.loc}</strong>
              <button style={S.btn} onClick={() => loadWeather()}><RefreshCw size={14} /> Sasisha</button>
            </div>
            {weather?.current ? (
              <div style={S.grid2}>
                <div style={S.pill}><Thermometer size={15} /> {weather.current.temperature_2m}°C</div>
                <div style={S.pill}><Droplets size={15} /> {weather.current.relative_humidity_2m}%</div>
                <div style={S.pill}><Wind size={15} /> {weather.current.wind_speed_10m} km/h</div>
                <div style={S.pill}><AlertTriangle size={15} /> Mvua {weather.current.precipitation} mm</div>
              </div>
            ) : <div style={{ fontSize: 13, color: "#6b7280" }}>Inavuta hali ya hewa...</div>}
          </div>
        )}

        {tab === "logs" && (
          <>
            <form style={S.card} onSubmit={(e) => {
              e.preventDefault();
              if (!logNote.trim()) return;
              setData((p) => ({ ...p, logs: [{ id: String(Date.now()), date: new Date().toLocaleDateString(), note: logNote }, ...p.logs] }));
              setLogNote("");
            }}>
              <input style={S.input} placeholder="Ripoti ya ukuaji / afya ya miti..." value={logNote} onChange={(e) => setLogNote(e.target.value)} />
              <button style={{ ...S.btn, marginTop: 8 }} type="submit">Hifadhi Ripoti</button>
            </form>
            {data.logs.map((l) => <div key={l.id} style={S.card}><strong>{l.date}</strong><div>{l.note}</div></div>)}
          </>
        )}

        {tab === "finance" && (
          <>
            <form style={S.card} onSubmit={(e) => {
              e.preventDefault();
              const amt = txForm.type === "sale" ? (Number(txForm.kg) || 0) * (Number(txForm.price) || 0) : Number(txForm.amount) || 0;
              if (amt <= 0) return;
              setData((p) => ({ ...p, tx: [{ id: String(Date.now()), type: txForm.type, label: txForm.label || (txForm.type === "sale" ? "Mauzo" : "Matumizi"), amount: amt, kg: Number(txForm.kg) || 0 }, ...p.tx] }));
              setTxForm({ type: txForm.type, label: "", amount: "", kg: "", price: "" });
            }}>
              <div style={{ ...S.grid2, marginBottom: 8 }}>
                <button type="button" style={txForm.type === "expense" ? S.btn : S.pill} onClick={() => setTxForm({ ...txForm, type: "expense" })}><TrendingDown size={14} /> Matumizi</button>
                <button type="button" style={txForm.type === "sale" ? S.btn : S.pill} onClick={() => setTxForm({ ...txForm, type: "sale" })}><TrendingUp size={14} /> Mauzo</button>
              </div>
              {txForm.type === "expense" ? (
                <div style={{ display: "grid", gap: 8 }}>
                  <input style={S.input} placeholder="Aina (Vibaru, Dawa...)" value={txForm.label} onChange={(e) => setTxForm({ ...txForm, label: e.target.value })} />
                  <input style={S.input} type="number" placeholder="Kiasi (TZS)" value={txForm.amount} onChange={(e) => setTxForm({ ...txForm, amount: e.target.value })} required />
                </div>
              ) : (
                <div style={S.grid2}>
                  <input style={S.input} type="number" placeholder="Kilo (kg)" value={txForm.kg} onChange={(e) => setTxForm({ ...txForm, kg: e.target.value })} required />
                  <input style={S.input} type="number" placeholder="Bei / kg (TZS)" value={txForm.price} onChange={(e) => setTxForm({ ...txForm, price: e.target.value })} required />
                </div>
              )}
              <button style={{ ...S.btn, marginTop: 8 }} type="submit">Hifadhi</button>
            </form>
            {data.tx.map((x) => (
              <div key={x.id} style={{ ...S.card, display: "flex", justifyContent: "space-between" }}>
                <strong>{x.label} {x.kg ? `(${x.kg} kg)` : ""}</strong>
                <strong style={{ color: x.type === "sale" ? "#4c8c38" : "#dc2626" }}>{x.type === "sale" ? "+" : "-"}{fmt(x.amount)}</strong>
              </div>
            ))}
          </>
        )}

        {tab === "farm" && (
          <div style={{ ...S.card, display: "grid", gap: 8 }}>
            <input style={S.input} value={data.farm.name} onChange={(e) => setData((p) => ({ ...p, farm: { ...p.farm, name: e.target.value } }))} />
            <select style={S.input} value={data.farm.loc} onChange={(e) => {
              const l = LOCS.find((x) => x.name === e.target.value);
              if (l) setData((p) => ({ ...p, farm: { ...p.farm, loc: l.name, lat: l.lat, lon: l.lon } }));
            }}>
              {LOCS.map((l) => <option key={l.name}>{l.name}</option>)}
            </select>
            <input style={S.input} type="number" value={data.farm.acres} onChange={(e) => setData((p) => ({ ...p, farm: { ...p.farm, acres: Number(e.target.value) } }))} />
            <input style={S.input} type="number" value={data.farm.trees} onChange={(e) => setData((p) => ({ ...p, farm: { ...p.farm, trees: Number(e.target.value) } }))} />
          </div>
        )}
      </main>

      <nav style={S.dock}>
        {nav.filter((n) => n.id !== "farm").map((n) => {
          const Icon = n.icon;
          const active = tab === n.id;
          return (
            <button key={n.id} onClick={() => setTab(n.id)} style={{ background: active ? "#fff" : "transparent", color: active ? "#4c8c38" : "#e8f5e3", border: "none", borderRadius: 12, padding: "5px 7px", fontSize: 9.5, fontWeight: 700, display: "flex", flexDirection: "column", alignItems: "center", gap: 2 }}>
              <Icon size={17} />{n.label}
            </button>
          );
        })}
      </nav>
    </div>
  );
}
