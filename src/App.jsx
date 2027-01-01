import React, { useState, useEffect, useMemo } from "react";
import {
  LayoutDashboard,
  CalendarDays,
  CloudSun,
  Sprout,
  Wallet,
  MapPin,
  Plus,
  AlertTriangle,
  Printer,
  Trash2,
  TrendingUp,
  TrendingDown,
  Droplets,
  Wind,
  Thermometer,
  Globe,
  RefreshCw,
  CheckCircle2,
  Sparkles,
} from "lucide-react";

const STORAGE_KEY = "koroshopro_os_v2";

const LOCATIONS = [
  { name: "Dodoma (Kongwa)", lat: -6.2, lon: 36.4167 },
  { name: "Mtwara (Masasi / Newala)", lat: -10.7167, lon: 38.8 },
  { name: "Lindi (Nachingwea / Ruangwa)", lat: -10.3725, lon: 38.7625 },
  { name: "Pwani (Kibaha / Rufiji / Kisarawe)", lat: -6.7667, lon: 38.9167 },
  { name: "Ruvuma (Tunduru)", lat: -11.0667, lon: 37.35 },
  { name: "Tanga (Handeni / Korogwe)", lat: -5.4333, lon: 38.0167 },
];

const DEFAULT_TASKS = [
  {
    id: "t1",
    month: "Jan - Feb",
    title: "Usafi wa shamba & Kupogoa (Pruning)",
    budget: 250000,
    actualCost: 0,
    status: "Haijaanza",
    notes: "Ondoa matawi makavu, magonjwa, na magugu kuzunguka shina.",
  },
  {
    id: "t2",
    month: "Mar - Apr",
    title: "Kufyeka magugu & Mifereji ya maji",
    budget: 180000,
    actualCost: 0,
    status: "Haijaanza",
    notes: "Hakikisha maji ya mvua hayatuami kwenye mikorosho.",
  },
  {
    id: "t3",
    month: "Mei - Jun",
    title: "Palizi kabla ya maua & Ukaguzi",
    budget: 200000,
    actualCost: 0,
    status: "Haijaanza",
    notes: "Kagua wadudu wa Helopeltis na anza maandalizi ya dawa.",
  },
  {
    id: "t4",
    month: "Jul - Ago",
    title: "Kupulizia dawa ya ukungu/bweni (Awamu 1 & 2)",
    budget: 450000,
    actualCost: 0,
    status: "Haijaanza",
    notes: "Tumia Sulphur au Fungicide asubuhi/jioni.",
  },
  {
    id: "t5",
    month: "Sep",
    title: "Dawa awamu ya mwisho & Usafi chini ya miti",
    budget: 300000,
    actualCost: 0,
    status: "Haijaanza",
    notes: "Andaa eneo safi chini ya mikorosho kwa kuokota.",
  },
  {
    id: "t6",
    month: "Okt - Des",
    title: "Kuvuna, kuanika & kuuza mnadani (AMCOS)",
    budget: 400000,
    actualCost: 0,
    status: "Haijaanza",
    notes: "Anika korosho unyevu <10% na panga kwenye magunia.",
  },
];

const INITIAL_STATE = {
  lang: "sw",
  farm: {
    name: "Shamba la Korosho",
    locationName: LOCATIONS[0].name,
    lat: LOCATIONS[0].lat,
    lon: LOCATIONS[0].lon,
    acres: 10,
    trees: 400,
    variety: "AC4 / AZA2",
    treeAge: "Miaka 5 (Inazaa)",
  },
  tasks: DEFAULT_TASKS,
  logs: [],
  transactions: [],
};

const formatTZS = (n) =>
  new Intl.NumberFormat("sw-TZ", {
    style: "currency",
    currency: "TZS",
    maximumFractionDigits: 0,
  }).format(Number(n) || 0);

const MODERN_CSS = `
  :root {
    --bg: #07130f;
    --bg-card: rgba(13, 33, 26, 0.78);
    --bg-card-solid: #0f261e;
    --border: rgba(52, 211, 153, 0.16);
    --text: #ecfdf5;
    --muted: #94b4a7;
    --emerald: #10b981;
    --emerald-dark: #064e3b;
    --amber: #f59e0b;
    --red: #f43f5e;
  }
  * { box-sizing: border-box; margin: 0; padding: 0; font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; }
  body {
    background: radial-gradient(circle at top right, #0d3b2c 0%, #07130f 55%, #040b09 100%);
    color: var(--text);
    min-height: 100vh;
    -webkit-font-smoothing: antialiased;
  }
  .kp-app { min-height: 100vh; padding-bottom: 88px; }
  .kp-header {
    position: sticky; top: 0; z-index: 40;
    background: rgba(7, 19, 15, 0.85);
    backdrop-filter: blur(16px);
    -webkit-backdrop-filter: blur(16px);
    border-bottom: 1px solid var(--border);
  }
  .kp-header-inner {
    max-width: 1024px; margin: 0 auto; padding: 14px 16px;
    display: flex; align-items: center; justify-content: space-between; gap: 12px;
  }
  .kp-brand { display: flex; align-items: center; gap: 10px; }
  .kp-logo {
    width: 40px; height: 40px; border-radius: 14px;
    background: linear-gradient(135deg, #10b981 0%, #047857 100%);
    display: flex; align-items: center; justify-content: center;
    box-shadow: 0 8px 20px rgba(16, 185, 129, 0.3);
    color: #fff;
  }
  .kp-title { font-size: 17px; font-weight: 800; letter-spacing: -0.3px; display: flex; align-items: center; gap: 6px; }
  .kp-sub { font-size: 11.5px; color: var(--muted); margin-top: 1px; }
  .kp-actions { display: flex; align-items: center; gap: 8px; }
  .kp-icon-btn {
    background: rgba(255,255,255,0.06); border: 1px solid var(--border);
    color: var(--text); padding: 8px 12px; border-radius: 12px;
    font-size: 12px; font-weight: 700; cursor: pointer;
    display: inline-flex; align-items: center; gap: 6px;
    transition: 0.2s;
  }
  .kp-icon-btn:hover { background: rgba(16, 185, 129, 0.18); border-color: var(--emerald); }
  .kp-desktop-nav {
    display: none; max-width: 1024px; margin: 0 auto; padding: 0 16px;
    gap: 6px; border-top: 1px solid rgba(255,255,255,0.05);
  }
  @media (min-width: 768px) {
    .kp-desktop-nav { display: flex; }
    .kp-app { padding-bottom: 32px; }
  }
  .kp-tab {
    background: transparent; border: none; color: var(--muted);
    padding: 12px 16px; font-size: 13px; font-weight: 600;
    display: inline-flex; align-items: center; gap: 7px;
    border-bottom: 2px solid transparent; cursor: pointer; transition: 0.2s;
  }
  .kp-tab.active { color: #34d399; border-bottom-color: var(--amber); }
  .kp-main { max-width: 1024px; margin: 0 auto; padding: 18px 16px; display: flex; flex-direction: column; gap: 16px; }
  .kp-card {
    background: var(--bg-card);
    backdrop-filter: blur(12px);
    -webkit-backdrop-filter: blur(12px);
    border: 1px solid var(--border);
    border-radius: 20px; padding: 18px;
    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.25);
  }
  .kp-hero {
    background: linear-gradient(135deg, rgba(16, 185, 129, 0.22) 0%, rgba(245, 158, 11, 0.12) 100%);
    border: 1px solid rgba(52, 211, 153, 0.28);
    border-radius: 22px; padding: 20px;
    display: flex; flex-direction: column; gap: 10px;
  }
  .kp-badge {
    display: inline-flex; align-items: center; gap: 5px;
    font-size: 11px; font-weight: 700; padding: 4px 10px;
    border-radius: 999px; width: fit-content;
    background: rgba(245, 158, 11, 0.18); color: #fcd34d;
    border: 1px solid rgba(245, 158, 11, 0.3);
  }
  .kp-grid-2 { display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px; }
  .kp-grid-3 { display: grid; grid-template-columns: 1fr; gap: 12px; }
  .kp-grid-4 { display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px; }
  @media (min-width: 768px) {
    .kp-grid-3 { grid-template-columns: repeat(3, 1fr); }
    .kp-grid-4 { grid-template-columns: repeat(4, 1fr); }
  }
  .kp-stat-label { font-size: 11.5px; color: var(--muted); font-weight: 600; }
  .kp-stat-val { font-size: 19px; font-weight: 800; margin-top: 6px; letter-spacing: -0.3px; }
  .text-emerald { color: #34d399; }
  .text-amber { color: #fbbf24; }
  .text-red { color: #fb7185; }
  .kp-alert {
    border-radius: 18px; padding: 14px 16px;
    display: flex; gap: 12px; align-items: flex-start; border: 1px solid;
  }
  .kp-alert.green { background: rgba(16, 185, 129, 0.14); border-color: rgba(16, 185, 129, 0.35); color: #a7f3d0; }
  .kp-alert.yellow { background: rgba(245, 158, 11, 0.14); border-color: rgba(245, 158, 11, 0.35); color: #fde68a; }
  .kp-alert.red { background: rgba(244, 63, 94, 0.14); border-color: rgba(244, 63, 94, 0.35); color: #fecdd3; }
  .kp-input, .kp-select, .kp-textarea {
    width: 100%; background: rgba(4, 11, 9, 0.65);
    border: 1px solid rgba(52, 211, 153, 0.22);
    color: var(--text); border-radius: 12px;
    padding: 11px 13px; font-size: 13.5px; outline: none;
    transition: 0.2s;
  }
  .kp-input:focus, .kp-select:focus, .kp-textarea:focus {
    border-color: #10b981; box-shadow: 0 0 0 3px rgba(16, 185, 129, 0.18);
  }
  .kp-btn {
    background: linear-gradient(135deg, #10b981 0%, #059669 100%);
    color: #022c22; font-weight: 800; font-size: 13.5px;
    border: none; border-radius: 12px; padding: 11px 18px;
    cursor: pointer; display: inline-flex; align-items: center; justify-content: center; gap: 7px;
    box-shadow: 0 6px 18px rgba(16, 185, 129, 0.25);
    transition: 0.2s;
  }
  .kp-btn:hover { transform: translateY(-1px); filter: brightness(1.06); }
  .kp-btn-danger { background: linear-gradient(135deg, #f43f5e 0%, #e11d48 100%); color: #fff; box-shadow: none; }
  .kp-btn-ghost { background: rgba(255,255,255,0.06); color: var(--text); box-shadow: none; border: 1px solid var(--border); }
  .kp-bottom-nav {
    position: fixed; bottom: 12px; left: 12px; right: 12px; z-index: 50;
    background: rgba(10, 27, 21, 0.92);
    backdrop-filter: blur(18px);
    -webkit-backdrop-filter: blur(18px);
    border: 1px solid rgba(52, 211, 153, 0.25);
    border-radius: 22px; padding: 6px 4px;
    display: flex; justify-content: space-around;
    box-shadow: 0 12px 35px rgba(0, 0, 0, 0.55);
  }
  @media (min-width: 768px) { .kp-bottom-nav { display: none; } }
  .kp-nav-item {
    background: transparent; border: none; color: #7ca394;
    display: flex; flex-direction: column; align-items: center; gap: 3px;
    padding: 7px 6px; border-radius: 14px; font-size: 10px; font-weight: 700;
    cursor: pointer; transition: 0.2s; flex: 1;
  }
  .kp-nav-item.active {
    color: #022c22;
    background: linear-gradient(135deg, #34d399 0%, #10b981 100%);
  }
  .kp-mini-box {
    background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.06);
    padding: 12px; border-radius: 14px;
  }
  .kp-progress-bg { width: 100%; height: 8px; background: rgba(255,255,255,0.08); border-radius: 999px; overflow: hidden; margin-top: 8px; }
  .kp-progress-fill { height: 100%; background: linear-gradient(90deg, #10b981, #f59e0b); border-radius: 999px; transition: 0.4s; }
  .kp-row { display: flex; align-items: center; justify-content: space-between; padding: 12px 0; border-bottom: 1px solid rgba(255,255,255,0.06); font-size: 13px; }
  .kp-row:last-child { border-bottom: none; }
  @media print {
    .kp-header, .kp-bottom-nav, .no-print { display: none !important; }
    body { background: #fff; color: #000; }
    .kp-card { background: #fff; color: #000; border: 1px solid #ccc; box-shadow: none; }
  }
`;

export default function App() {
  const [data, setData] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : INITIAL_STATE;
    } catch {
      return INITIAL_STATE;
    }
  });

  const [activeTab, setActiveTab] = useState("dashboard");
  const [weather, setWeather] = useState(null);
  const [weatherLoading, setWeatherLoading] = useState(false);
  const [weatherError, setWeatherError] = useState("");

  const [newTask, setNewTask] = useState({ month: "Julai", title: "", budget: "", notes: "" });
  const [newLog, setNewLog] = useState({
    date: new Date().toISOString().split("T")[0],
    stage: "Ukuaji wa Majani",
    health: "Nzuri",
    note: "",
  });
  const [newTx, setNewTx] = useState({
    type: "expense",
    date: new Date().toISOString().split("T")[0],
    category: "Vibaru / Wafanyakazi",
    description: "",
    amount: "",
    kg: "",
    pricePerKg: "",
  });

  const sw = data.lang === "sw";

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {}
  }, [data]);

  const fetchWeather = async (lat, lon) => {
    setWeatherLoading(true);
    setWeatherError("");
    try {
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,precipitation,wind_speed_10m&daily=temperature_2m_max,temperature_2m_min,precipitation_sum&timezone=auto&forecast_days=5`;
      const res = await fetch(url);
      if (!res.ok) throw new Error();
      const json = await res.json();
      setWeather(json);
    } catch {
      setWeatherError(sw ? "Mtandao haupatikani kwa sasa." : "Network unavailable.");
    } finally {
      setWeatherLoading(false);
    }
  };

  useEffect(() => {
    fetchWeather(data.farm.lat, data.farm.lon);
  }, [data.farm.lat, data.farm.lon]);

  const advisory = useMemo(() => {
    if (!weather?.current) return null;
    const { relative_humidity_2m: hum, precipitation: rain, wind_speed_10m: wind } = weather.current;
    const nextRain = weather.daily?.precipitation_sum?.[1] || 0;

    if (rain > 0.5 || nextRain > 5) {
      return {
        level: "red",
        title: sw ? "Tahadhari ya Mvua" : "Rain Alert",
        text: sw
          ? "Mvua imerekodiwa au inatarajiwa. USIPULIZIE dawa leo ili isioshwe. Hakikisha mifereji iko wazi."
          : "Rain detected or expected. Avoid spraying today to prevent wash-off.",
      };
    }
    if (hum >= 80) {
      return {
        level: "yellow",
        title: sw ? "Hatari ya Bweni (Powdery Mildew)" : "Powdery Mildew Risk",
        text: sw
          ? `Unyevunyevu uko juu (${hum}%). Kagua maua na machipukizi kisha panga kupulizia dawa.`
          : `High humidity (${hum}%). Inspect flowers and plan fungicide spraying.`,
      };
    }
    if (wind > 18) {
      return {
        level: "yellow",
        title: sw ? "Upepo Mkali" : "High Wind Warning",
        text: sw ? `Upepo ni ${wind} km/h. Sitisha kupulizia dawa.` : `Wind is ${wind} km/h. Delay spraying.`,
      };
    }
    return {
      level: "green",
      title: sw ? "Hali ya Hewa ni Nzuri" : "Good Weather Conditions",
      text: sw
        ? "Hali inaruhusu palizi, kupogoa, ukaguzi wa miti, au kupulizia dawa asubuhi/jioni."
        : "Great conditions for weeding, pruning, scouting, or spraying.",
    };
  }, [weather, sw]);

  const finance = useMemo(() => {
    const expenses = data.transactions
      .filter((t) => t.type === "expense")
      .reduce((s, t) => s + Number(t.amount || 0), 0);
    const taskActuals = data.tasks.reduce((s, t) => s + Number(t.actualCost || 0), 0);
    const totalExpenses = expenses + taskActuals;
    const totalSales = data.transactions
      .filter((t) => t.type === "sale")
      .reduce((s, t) => s + Number(t.amount || 0), 0);
    const totalKg = data.transactions
      .filter((t) => t.type === "sale")
      .reduce((s, t) => s + Number(t.kg || 0), 0);
    const profit = totalSales - totalExpenses;
    const costPerKg = totalKg > 0 ? totalExpenses / totalKg : 0;
    return { totalExpenses, totalSales, totalKg, profit, costPerKg };
  }, [data.transactions, data.tasks]);

  const completedTasks = data.tasks.filter((t) => t.status === "Imekamilika").length;
  const progressPct = data.tasks.length ? Math.round((completedTasks / data.tasks.length) * 100) : 0;

  const navItems = [
    { id: "dashboard", label: sw ? "Nyumbani" : "Home", icon: LayoutDashboard },
    { id: "tasks", label: sw ? "Ratiba" : "Tasks", icon: CalendarDays },
    { id: "weather", label: sw ? "Hewa" : "Weather", icon: CloudSun },
    { id: "logs", label: sw ? "Ukuaji" : "Growth", icon: Sprout },
    { id: "finance", label: sw ? "Fedha" : "Finance", icon: Wallet },
    { id: "farm", label: sw ? "Shamba" : "Farm", icon: MapPin },
  ];

  return (
    <>
      <style>{MODERN_CSS}</style>
      <div className="kp-app">
        {/* Header */}
        <header className="kp-header">
          <div className="kp-header-inner">
            <div className="kp-brand">
              <div className="kp-logo">
                <Sprout size={22} />
              </div>
              <div>
                <div className="kp-title">
                  KoroshoPro OS <Sparkles size={14} color="#fbbf24" />
                </div>
                <div className="kp-sub">{data.farm.name} • {data.farm.locationName}</div>
              </div>
            </div>
            <div className="kp-actions">
              <button className="kp-icon-btn" onClick={() => window.print()}>
                <Printer size={15} />
              </button>
              <button
                className="kp-icon-btn"
                onClick={() => setData((p) => ({ ...p, lang: p.lang === "sw" ? "en" : "sw" }))}
              >
                <Globe size={14} /> {sw ? "EN" : "SW"}
              </button>
            </div>
          </div>
          <nav className="kp-desktop-nav">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`kp-tab ${activeTab === item.id ? "active" : ""}`}
                >
                  <Icon size={16} /> {item.label}
                </button>
              );
            })}
          </nav>
        </header>

        <main className="kp-main">
          {/* DASHBOARD */}
          {activeTab === "dashboard" && (
            <>
              <div className="kp-hero">
                <span className="kp-badge">
                  <Sparkles size={12} /> {sw ? "Muhtasari wa Msimu" : "Season Overview"}
                </span>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", flexWrap: "wrap", gap: 10 }}>
                  <div>
                    <div className="kp-stat-label">{sw ? "Faida / Hasara Halisi" : "Net Profit / Loss"}</div>
                    <div style={{ fontSize: 28, fontWeight: 900, marginTop: 4 }} className={finance.profit >= 0 ? "text-emerald" : "text-red"}>
                      {formatTZS(finance.profit)}
                    </div>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <div className="kp-stat-label">{sw ? "Utekelezaji wa Ratiba" : "Task Progress"}</div>
                    <div style={{ fontSize: 16, fontWeight: 800, color: "#fbbf24" }}>{progressPct}% ({completedTasks}/{data.tasks.length})</div>
                  </div>
                </div>
                <div className="kp-progress-bg">
                  <div className="kp-progress-fill" style={{ width: `${progressPct}%` }} />
                </div>
              </div>

              {advisory && (
                <div className={`kp-alert ${advisory.level}`}>
                  <AlertTriangle size={20} style={{ flexShrink: 0, marginTop: 2 }} />
                  <div>
                    <div style={{ fontWeight: 800, fontSize: 13.5 }}>{advisory.title}</div>
                    <div style={{ fontSize: 12.5, marginTop: 3, opacity: 0.92 }}>{advisory.text}</div>
                  </div>
                </div>
              )}

              <div className="kp-grid-4">
                <div className="kp-card">
                  <div className="kp-stat-label">{sw ? "Gharama Zote" : "Total Costs"}</div>
                  <div className="kp-stat-val text-red">{formatTZS(finance.totalExpenses)}</div>
                </div>
                <div className="kp-card">
                  <div className="kp-stat-label">{sw ? "Mauzo Yote" : "Total Sales"}</div>
                  <div className="kp-stat-val text-emerald">{formatTZS(finance.totalSales)}</div>
                </div>
                <div className="kp-card">
                  <div className="kp-stat-label">{sw ? "Jumla ya Kilo" : "Total Harvest"}</div>
                  <div className="kp-stat-val text-amber">{finance.totalKg} kg</div>
                </div>
                <div className="kp-card">
                  <div className="kp-stat-label">{sw ? "Gharama / kg" : "Cost / kg"}</div>
                  <div className="kp-stat-val">{finance.totalKg > 0 ? formatTZS(finance.costPerKg) : "-"}</div>
                </div>
              </div>

              <div className="kp-card">
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
                  <h3 style={{ fontSize: 14.5, fontWeight: 800 }}>{sw ? "Taarifa za Shamba" : "Farm Profile"}</h3>
                  <button className="kp-icon-btn" onClick={() => setActiveTab("farm")}>{sw ? "Hariri" : "Edit"}</button>
                </div>
                <div className="kp-grid-4">
                  <div className="kp-mini-box">
                    <div className="kp-stat-label">{sw ? "Ukubwa" : "Size"}</div>
                    <div style={{ fontWeight: 800, fontSize: 14, marginTop: 3 }}>{data.farm.acres} Ekari</div>
                  </div>
                  <div className="kp-mini-box">
                    <div className="kp-stat-label">{sw ? "Mikorosho" : "Trees"}</div>
                    <div style={{ fontWeight: 800, fontSize: 14, marginTop: 3 }}>{data.farm.trees} Miti</div>
                  </div>
                  <div className="kp-mini-box">
                    <div className="kp-stat-label">{sw ? "Aina" : "Variety"}</div>
                    <div style={{ fontWeight: 800, fontSize: 14, marginTop: 3 }}>{data.farm.variety}</div>
                  </div>
                  <div className="kp-mini-box">
                    <div className="kp-stat-label">{sw ? "Umri" : "Age"}</div>
                    <div style={{ fontWeight: 800, fontSize: 14, marginTop: 3 }}>{data.farm.treeAge}</div>
                  </div>
                </div>
              </div>
            </>
          )}

          {/* TASKS */}
          {activeTab === "tasks" && (
            <>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!newTask.title.trim()) return;
                  setData((p) => ({
                    ...p,
                    tasks: [
                      ...p.tasks,
                      { id: "t" + Date.now(), month: newTask.month, title: newTask.title, budget: Number(newTask.budget) || 0, actualCost: 0, status: "Haijaanza", notes: newTask.notes },
                    ],
                  }));
                  setNewTask({ month: "Julai", title: "", budget: "", notes: "" });
                }}
                className="kp-card no-print"
              >
                <h3 style={{ fontSize: 14.5, fontWeight: 800, marginBottom: 12 }}>{sw ? "Ongeza Shughuli Mpya" : "Add New Activity"}</h3>
                <div className="kp-grid-3" style={{ marginBottom: 12 }}>
                  <input className="kp-input" placeholder={sw ? "Mwezi" : "Month"} value={newTask.month} onChange={(e) => setNewTask({ ...newTask, month: e.target.value })} />
                  <input className="kp-input" placeholder={sw ? "Jina la shughuli..." : "Activity..."} value={newTask.title} onChange={(e) => setNewTask({ ...newTask, title: e.target.value })} required />
                  <input className="kp-input" type="number" placeholder={sw ? "Bajeti (TZS)" : "Budget (TZS)"} value={newTask.budget} onChange={(e) => setNewTask({ ...newTask, budget: e.target.value })} />
                </div>
                <button type="submit" className="kp-btn"><Plus size={16} /> {sw ? "Hifadhi Shughuli" : "Save Task"}</button>
              </form>

              {data.tasks.map((task) => (
                <div key={task.id} className="kp-card">
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 10 }}>
                    <div>
                      <span className="kp-badge">{task.month}</span>
                      <div style={{ fontWeight: 800, fontSize: 14.5, marginTop: 6 }}>{task.title}</div>
                      {task.notes && <div style={{ fontSize: 12, color: "var(--muted)", marginTop: 3 }}>{task.notes}</div>}
                    </div>
                    <button className="kp-icon-btn no-print" onClick={() => setData((p) => ({ ...p, tasks: p.tasks.filter((t) => t.id !== task.id) }))}>
                      <Trash2 size={14} color="#fb7185" />
                    </button>
                  </div>
                  <div className="kp-grid-3" style={{ marginTop: 14 }}>
                    <div>
                      <div className="kp-stat-label" style={{ marginBottom: 4 }}>{sw ? "Hali" : "Status"}</div>
                      <select
                        className="kp-select"
                        value={task.status}
                        onChange={(e) => setData((p) => ({ ...p, tasks: p.tasks.map((t) => (t.id === task.id ? { ...t, status: e.target.value } : t)) }))}
                      >
                        <option value="Haijaanza">Haijaanza</option>
                        <option value="Inaendelea">Inaendelea</option>
                        <option value="Imekamilika">Imekamilika</option>
                      </select>
                    </div>
                    <div>
                      <div className="kp-stat-label" style={{ marginBottom: 4 }}>{sw ? "Bajeti" : "Budget"}</div>
                      <div className="kp-mini-box" style={{ fontWeight: 800 }}>{formatTZS(task.budget)}</div>
                    </div>
                    <div>
                      <div className="kp-stat-label" style={{ marginBottom: 4 }}>{sw ? "Gharama Halisi (TZS)" : "Actual Cost"}</div>
                      <input
                        className="kp-input"
                        type="number"
                        placeholder="0"
                        value={task.actualCost || ""}
                        onChange={(e) => setData((p) => ({ ...p, tasks: p.tasks.map((t) => (t.id === task.id ? { ...t, actualCost: Number(e.target.value) || 0 } : t)) }))}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </>
          )}

          {/* WEATHER */}
          {activeTab === "weather" && (
            <>
              <div className="kp-card" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
                <div>
                  <h3 style={{ fontSize: 15, fontWeight: 800 }}>{data.farm.locationName}</h3>
                  <div className="kp-stat-label">Lat: {data.farm.lat.toFixed(2)}, Lon: {data.farm.lon.toFixed(2)}</div>
                </div>
                <button className="kp-btn" onClick={() => fetchWeather(data.farm.lat, data.farm.lon)} disabled={weatherLoading}>
                  <RefreshCw size={15} /> {sw ? "Sasisha Hewa" : "Refresh"}
                </button>
              </div>
              {weatherError && <div className="kp-alert red">{weatherError}</div>}
              {weather?.current && (
                <>
                  <div className="kp-grid-4">
                    <div className="kp-card" style={{ textAlign: "center" }}>
                      <Thermometer size={22} color="#fbbf24" style={{ margin: "0 auto 6px" }} />
                      <div className="kp-stat-label">{sw ? "Joto" : "Temp"}</div>
                      <div className="kp-stat-val">{weather.current.temperature_2m}°C</div>
                    </div>
                    <div className="kp-card" style={{ textAlign: "center" }}>
                      <Droplets size={22} color="#38bdf8" style={{ margin: "0 auto 6px" }} />
                      <div className="kp-stat-label">{sw ? "Unyevunyevu" : "Humidity"}</div>
                      <div className="kp-stat-val">{weather.current.relative_humidity_2m}%</div>
                    </div>
                    <div className="kp-card" style={{ textAlign: "center" }}>
                      <Wind size={22} color="#34d399" style={{ margin: "0 auto 6px" }} />
                      <div className="kp-stat-label">{sw ? "Upepo" : "Wind"}</div>
                      <div className="kp-stat-val">{weather.current.wind_speed_10m} km/h</div>
                    </div>
                    <div className="kp-card" style={{ textAlign: "center" }}>
                      <CloudSun size={22} color="#f59e0b" style={{ margin: "0 auto 6px" }} />
                      <div className="kp-stat-label">{sw ? "Mvua" : "Rain"}</div>
                      <div className="kp-stat-val">{weather.current.precipitation} mm</div>
                    </div>
                  </div>
                  {advisory && (
                    <div className={`kp-alert ${advisory.level}`}>
                      <AlertTriangle size={20} style={{ flexShrink: 0 }} />
                      <div>
                        <div style={{ fontWeight: 800, fontSize: 13.5 }}>{advisory.title}</div>
                        <div style={{ fontSize: 12.5, marginTop: 3 }}>{advisory.text}</div>
                      </div>
                    </div>
                  )}
                  <div className="kp-card">
                    <h3 style={{ fontSize: 14.5, fontWeight: 800, marginBottom: 8 }}>{sw ? "Utabiri wa Siku 5" : "5-Day Forecast"}</h3>
                    {weather.daily?.time?.map((day, idx) => (
                      <div key={day} className="kp-row">
                        <span style={{ fontWeight: 700 }}>{day}</span>
                        <span style={{ color: "var(--muted)" }}>{weather.daily.temperature_2m_min[idx]}° – {weather.daily.temperature_2m_max[idx]}°C</span>
                        <span className="text-emerald" style={{ fontWeight: 700 }}>{weather.daily.precipitation_sum[idx]} mm</span>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </>
          )}

          {/* GROWTH LOGS */}
          {activeTab === "logs" && (
            <>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!newLog.note.trim()) return;
                  setData((p) => ({ ...p, logs: [{ id: "l" + Date.now(), ...newLog }, ...p.logs] }));
                  setNewLog({ ...newLog, note: "" });
                }}
                className="kp-card"
              >
                <h3 style={{ fontSize: 14.5, fontWeight: 800, marginBottom: 12 }}>Smart Daily Log ({sw ? "Ukuaji & Afya" : "Growth"})</h3>
                <div className="kp-grid-3" style={{ marginBottom: 12 }}>
                  <input className="kp-input" type="date" value={newLog.date} onChange={(e) => setNewLog({ ...newLog, date: e.target.value })} />
                  <select className="kp-select" value={newLog.stage} onChange={(e) => setNewLog({ ...newLog, stage: e.target.value })}>
                    <option>Ukuaji wa Majani</option>
                    <option>Kuchanua Maua</option>
                    <option>Matunda Machanga</option>
                    <option>Ukomavu & Kuvuna</option>
                  </select>
                  <select className="kp-select" value={newLog.health} onChange={(e) => setNewLog({ ...newLog, health: e.target.value })}>
                    <option>Nzuri</option>
                    <option>Wastani (Inahitaji Ukaguzi)</option>
                    <option>Hatari (Wadudu/Ugonjwa)</option>
                  </select>
                </div>
                <textarea className="kp-textarea" rows={2} placeholder={sw ? "Andika ulichokiona shambani leo..." : "Record observations..."} value={newLog.note} onChange={(e) => setNewLog({ ...newLog, note: e.target.value })} required style={{ marginBottom: 12 }} />
                <button type="submit" className="kp-btn"><CheckCircle2 size={16} /> {sw ? "Hifadhi Ripoti" : "Save Log"}</button>
              </form>
              {data.logs.length === 0 ? (
                <div className="kp-card" style={{ textAlign: "center", color: "var(--muted)", fontSize: 13 }}>{sw ? "Bado hakuna ripoti za ukuaji." : "No logs yet."}</div>
              ) : (
                data.logs.map((log) => (
                  <div key={log.id} className="kp-card">
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12.5, fontWeight: 700, marginBottom: 6 }}>
                      <span className="text-amber">{log.date} • {log.stage}</span>
                      <span className={log.health.startsWith("Nzuri") ? "text-emerald" : "text-red"}>{log.health}</span>
                    </div>
                    <div style={{ fontSize: 13.5 }}>{log.note}</div>
                  </div>
                ))
              )}
            </>
          )}

          {/* FINANCE */}
          {activeTab === "finance" && (
            <>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const isSale = newTx.type === "sale";
                  const amount = isSale ? Number(newTx.kg || 0) * Number(newTx.pricePerKg || 0) : Number(newTx.amount || 0);
                  if (amount <= 0) return;
                  setData((p) => ({
                    ...p,
                    transactions: [{ id: "tx" + Date.now(), ...newTx, amount, kg: isSale ? Number(newTx.kg || 0) : 0, pricePerKg: isSale ? Number(newTx.pricePerKg || 0) : 0 }, ...p.transactions],
                  }));
                  setNewTx({ ...newTx, description: "", amount: "", kg: "", pricePerKg: "" });
                }}
                className="kp-card no-print"
              >
                <div className="kp-grid-2" style={{ marginBottom: 12 }}>
                  <button type="button" onClick={() => setNewTx({ ...newTx, type: "expense" })} className={`kp-btn ${newTx.type === "expense" ? "kp-btn-danger" : "kp-btn-ghost"}`}>
                    <TrendingDown size={15} /> {sw ? "Matumizi" : "Expense"}
                  </button>
                  <button type="button" onClick={() => setNewTx({ ...newTx, type: "sale" })} className={`kp-btn ${newTx.type === "sale" ? "" : "kp-btn-ghost"}`}>
                    <TrendingUp size={15} /> {sw ? "Mauzo" : "Sale"}
                  </button>
                </div>
                <div className="kp-grid-3" style={{ marginBottom: 12 }}>
                  <input className="kp-input" type="date" value={newTx.date} onChange={(e) => setNewTx({ ...newTx, date: e.target.value })} />
                  {newTx.type === "expense" ? (
                    <>
                      <select className="kp-select" value={newTx.category} onChange={(e) => setNewTx({ ...newTx, category: e.target.value })}>
                        <option>Vibaru / Wafanyakazi</option>
                        <option>Dawa & Pembejeo</option>
                        <option>Magunia & Vifungashio</option>
                        <option>Usafiri & Mafuta</option>
                        <option>Mengineyo</option>
                      </select>
                      <input className="kp-input" type="number" placeholder="Kiasi (TZS)" value={newTx.amount} onChange={(e) => setNewTx({ ...newTx, amount: e.target.value })} required />
                    </>
                  ) : (
                    <>
                      <input className="kp-input" type="number" placeholder="Kilo (kg)" value={newTx.kg} onChange={(e) => setNewTx({ ...newTx, kg: e.target.value })} required />
                      <input className="kp-input" type="number" placeholder="Bei kwa kg (TZS)" value={newTx.pricePerKg} onChange={(e) => setNewTx({ ...newTx, pricePerKg: e.target.value })} required />
                    </>
                  )}
                </div>
                <input className="kp-input" placeholder={sw ? "Maelezo mafupi..." : "Short note..."} value={newTx.description} onChange={(e) => setNewTx({ ...newTx, description: e.target.value })} style={{ marginBottom: 12 }} />
                <button type="submit" className="kp-btn">{sw ? "Hifadhi Kwenye Leja" : "Save Entry"}</button>
              </form>

              <div className="kp-card">
                <div style={{ display: "flex", justifyContent: "space-between", fontWeight: 800, fontSize: 13.5, marginBottom: 8 }}>
                  <span>{sw ? "Kumbukumbu za Fedha" : "Financial Ledger"}</span>
                  <span className="text-amber">{finance.totalKg} kg</span>
                </div>
                {data.transactions.length === 0 ? (
                  <div style={{ textAlign: "center", color: "var(--muted)", fontSize: 13, padding: "16px 0" }}>{sw ? "Hakuna miamala bado." : "No transactions yet."}</div>
                ) : (
                  data.transactions.map((tx) => (
                    <div key={tx.id} className="kp-row">
                      <div>
                        <div style={{ fontWeight: 700 }}>{tx.type === "sale" ? `Mauzo: ${tx.kg} kg × ${formatTZS(tx.pricePerKg)}` : tx.category}</div>
                        <div style={{ fontSize: 11.5, color: "var(--muted)" }}>{tx.date} {tx.description ? `• ${tx.description}` : ""}</div>
                      </div>
                      <span style={{ fontWeight: 800 }} className={tx.type === "sale" ? "text-emerald" : "text-red"}>
                        {tx.type === "sale" ? "+" : "-"}{formatTZS(tx.amount)}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </>
          )}

          {/* FARM */}
          {activeTab === "farm" && (
            <div className="kp-card">
              <h3 style={{ fontSize: 15, fontWeight: 800, marginBottom: 14 }}>{sw ? "Taarifa za Shamba" : "Farm Profile"}</h3>
              <div className="kp-grid-3">
                <div>
                  <div className="kp-stat-label" style={{ marginBottom: 4 }}>{sw ? "Jina la Shamba" : "Farm Name"}</div>
                  <input className="kp-input" value={data.farm.name} onChange={(e) => setData((p) => ({ ...p, farm: { ...p.farm, name: e.target.value } }))} />
                </div>
                <div>
                  <div className="kp-stat-label" style={{ marginBottom: 4 }}>{sw ? "Eneo" : "Location"}</div>
                  <select
                    className="kp-select"
                    value={data.farm.locationName}
                    onChange={(e) => {
                      const loc = LOCATIONS.find((l) => l.name === e.target.value);
                      if (loc) setData((p) => ({ ...p, farm: { ...p.farm, locationName: loc.name, lat: loc.lat, lon: loc.lon } }));
                    }}
                  >
                    {LOCATIONS.map((l) => <option key={l.name} value={l.name}>{l.name}</option>)}
                  </select>
                </div>
                <div>
                  <div className="kp-stat-label" style={{ marginBottom: 4 }}>{sw ? "Ukubwa (Ekari)" : "Acres"}</div>
                  <input className="kp-input" type="number" value={data.farm.acres} onChange={(e) => setData((p) => ({ ...p, farm: { ...p.farm, acres: Number(e.target.value) } }))} />
                </div>
                <div>
                  <div className="kp-stat-label" style={{ marginBottom: 4 }}>{sw ? "Idadi ya Mikorosho" : "Trees"}</div>
                  <input className="kp-input" type="number" value={data.farm.trees} onChange={(e) => setData((p) => ({ ...p, farm: { ...p.farm, trees: Number(e.target.value) } }))} />
                </div>
                <div>
                  <div className="kp-stat-label" style={{ marginBottom: 4 }}>{sw ? "Aina ya Miche" : "Variety"}</div>
                  <input className="kp-input" value={data.farm.variety} onChange={(e) => setData((p) => ({ ...p, farm: { ...p.farm, variety: e.target.value } }))} />
                </div>
                <div>
                  <div className="kp-stat-label" style={{ marginBottom: 4 }}>{sw ? "Umri wa Miti" : "Tree Age"}</div>
                  <input className="kp-input" value={data.farm.treeAge} onChange={(e) => setData((p) => ({ ...p, farm: { ...p.farm, treeAge: e.target.value } }))} />
                </div>
              </div>
            </div>
          )}
        </main>

        {/* Floating Mobile Bottom Navigation */}
        <nav className="kp-bottom-nav">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`kp-nav-item ${activeTab === item.id ? "active" : ""}`}
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>
    </>
  );
}
