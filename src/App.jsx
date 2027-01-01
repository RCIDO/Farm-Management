import React, { useState, useEffect, useMemo } from "react";
import {
  Home,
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
  ChevronRight,
  User,
  Briefcase,
  Copy,
  Check,
  Sparkles,
} from "lucide-react";

const STORAGE_KEY = "koroshopro_farmer_link_v1";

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

const FARM_THEME_CSS = `
  :root {
    --green: #4c8c38;
    --green-dark: #3a6e29;
    --green-soft: #eef6eb;
    --amber: #f4b400;
    --ink: #1f2937;
    --muted: #6b7280;
    --border: #d8e5d3;
    --bg: #f4f7f2;
  }
  * { box-sizing: border-box; margin: 0; padding: 0; font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; }
  body { background: var(--bg); color: var(--ink); min-height: 100vh; }

  .fl-shell { min-height: 100vh; padding-bottom: 96px; }
  .fl-top {
    background: #ffffff;
    border-bottom: 1px solid var(--border);
    position: sticky; top: 0; z-index: 30;
  }
  .fl-top-inner {
    max-width: 980px; margin: 0 auto; padding: 14px 16px;
    display: flex; align-items: center; justify-content: space-between; gap: 10px;
  }
  .fl-greet-sub { font-size: 13px; color: var(--muted); font-weight: 500; }
  .fl-greet-title { font-size: 21px; font-weight: 800; color: var(--green); line-height: 1.15; }
  .fl-avatar {
    width: 40px; height: 40px; border-radius: 50%;
    background: var(--green); color: #fff;
    display: inline-flex; align-items: center; justify-content: center;
    border: none; cursor: pointer;
  }
  .fl-pill-btn {
    background: var(--green-soft); color: var(--green-dark);
    border: 1px solid var(--border); border-radius: 999px;
    padding: 7px 12px; font-size: 12px; font-weight: 700;
    cursor: pointer; display: inline-flex; align-items: center; gap: 5px;
  }
  .fl-manager-btn {
    background: var(--green); color: #ffffff;
    border: none; border-radius: 999px;
    padding: 8px 13px; font-size: 12px; font-weight: 800;
    cursor: pointer; display: inline-flex; align-items: center; gap: 6px;
    box-shadow: 0 3px 10px rgba(76, 140, 56, 0.25);
  }
  .fl-manager-btn.active {
    background: var(--green-dark);
    outline: 2px solid var(--amber);
  }

  .fl-desktop-tabs {
    display: none; max-width: 980px; margin: 0 auto; padding: 0 16px; gap: 6px;
  }
  @media (min-width: 768px) {
    .fl-desktop-tabs { display: flex; }
    .fl-shell { padding-bottom: 32px; }
  }
  .fl-dtab {
    background: transparent; border: none; color: var(--muted);
    padding: 11px 14px; font-size: 13px; font-weight: 700;
    border-bottom: 3px solid transparent; cursor: pointer;
    display: inline-flex; align-items: center; gap: 6px;
  }
  .fl-dtab.active { color: var(--green); border-bottom-color: var(--green); }

  .fl-container { max-width: 980px; margin: 0 auto; padding: 16px; display: flex; flex-direction: column; gap: 14px; }

  .fl-banner {
    background: linear-gradient(180deg, #b9e2f5 0%, #dff2d8 62%, #68a347 100%);
    border-radius: 22px; padding: 18px; position: relative; overflow: hidden;
    border: 1px solid var(--border); min-height: 126px;
    display: flex; flex-direction: column; justify-content: flex-end;
  }
  .fl-banner-badge {
    position: absolute; top: 12px; left: 12px;
    background: #ffffff; color: var(--green-dark);
    font-size: 11px; font-weight: 800; padding: 4px 10px; border-radius: 999px;
    box-shadow: 0 2px 8px rgba(0,0,0,0.08);
  }
  .fl-banner-card {
    background: rgba(255,255,255,0.92); border-radius: 14px;
    padding: 10px 14px; display: flex; justify-content: space-between; align-items: center;
  }

  .fl-grid-2 { display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px; }
  .fl-grid-3 { display: grid; grid-template-columns: 1fr; gap: 12px; }
  @media (min-width: 768px) { .fl-grid-3 { grid-template-columns: repeat(3, 1fr); } }

  .fl-stat-white {
    background: #ffffff; border: 2px solid var(--green); border-radius: 22px;
    padding: 18px 14px; text-align: center;
    display: flex; flex-direction: column; align-items: center; gap: 6px;
  }
  .fl-stat-green {
    background: var(--green); border: 2px solid var(--green); border-radius: 22px;
    padding: 18px 14px; text-align: center; color: #ffffff;
    display: flex; flex-direction: column; align-items: center; gap: 6px;
  }
  .fl-circle-arrow {
    width: 30px; height: 30px; border-radius: 50%;
    display: inline-flex; align-items: center; justify-content: center; margin-top: 4px;
  }
  .fl-circle-arrow.dark { background: var(--green); color: #fff; }
  .fl-circle-arrow.light { background: #fff; color: var(--green); }

  .fl-card {
    background: #ffffff; border: 1.5px solid var(--border);
    border-radius: 20px; padding: 16px;
    box-shadow: 0 4px 14px rgba(31, 41, 55, 0.04);
  }
  .fl-list-card {
    background: #ffffff; border: 1.5px solid var(--green);
    border-radius: 18px; padding: 14px 16px;
    display: flex; align-items: center; justify-content: space-between; gap: 12px;
  }
  .fl-tag {
    display: inline-block; background: var(--green); color: #fff;
    font-size: 11px; font-weight: 700; padding: 3px 10px; border-radius: 999px; margin-top: 4px;
  }

  .fl-alert {
    border-radius: 18px; padding: 14px 16px; display: flex; gap: 10px; align-items: flex-start;
    border: 1.5px solid; font-size: 13px;
  }
  .fl-alert.green { background: #eef6eb; border-color: var(--green); color: #1f4d16; }
  .fl-alert.yellow { background: #fffbeb; border-color: var(--amber); color: #78350f; }
  .fl-alert.red { background: #fef2f2; border-color: #dc2626; color: #7f1d1d; }

  .fl-input, .fl-select, .fl-textarea {
    width: 100%; background: #ffffff; border: 1.5px solid var(--border);
    border-radius: 14px; padding: 11px 13px; font-size: 13.5px; color: var(--ink); outline: none;
  }
  .fl-input:focus, .fl-select:focus, .fl-textarea:focus { border-color: var(--green); }

  .fl-btn {
    background: var(--green); color: #fff; border: none; border-radius: 999px;
    padding: 12px 20px; font-size: 13.5px; font-weight: 800; cursor: pointer;
    display: inline-flex; align-items: center; justify-content: center; gap: 7px;
  }
  .fl-btn:hover { background: var(--green-dark); }
  .fl-btn-outline {
    background: #fff; color: var(--green); border: 1.5px solid var(--green);
    border-radius: 999px; padding: 10px 16px; font-size: 13px; font-weight: 700; cursor: pointer;
    display: inline-flex; align-items: center; justify-content: center; gap: 6px;
  }

  .fl-dock-wrap {
    position: fixed; bottom: 0; left: 0; right: 0; z-index: 40;
    pointer-events: none;
  }
  @media (min-width: 768px) { .fl-dock-wrap { display: none; } }
  .fl-dock {
    pointer-events: auto;
    background: var(--green);
    border-top-left-radius: 28px; border-top-right-radius: 28px;
    padding: 10px 8px 14px;
    display: flex; justify-content: space-around; align-items: center;
    box-shadow: 0 -6px 24px rgba(0,0,0,0.12);
  }
  .fl-dock-btn {
    background: transparent; border: none; color: #dcefd6;
    display: flex; flex-direction: column; align-items: center; gap: 2px;
    font-size: 9.5px; font-weight: 700; padding: 6px 6px; border-radius: 14px; cursor: pointer;
  }
  .fl-dock-btn.active {
    background: #ffffff; color: var(--green);
  }
  @media print {
    .fl-top, .fl-dock-wrap, .no-print { display: none !important; }
    body { background: #fff; }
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

  const [tab, setTab] = useState("home");
  const [weather, setWeather] = useState(null);
  const [loadingW, setLoadingW] = useState(false);
  const [copied, setCopied] = useState(false);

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
    setLoadingW(true);
    try {
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,precipitation,wind_speed_10m&daily=temperature_2m_max,temperature_2m_min,precipitation_sum&timezone=auto&forecast_days=5`;
      const res = await fetch(url);
      if (res.ok) setWeather(await res.json());
    } catch {}
    finally { setLoadingW(false); }
  };

  useEffect(() => {
    fetchWeather(data.farm.lat, data.farm.lon);
  }, [data.farm.lat, data.farm.lon]);

  const advisory = useMemo(() => {
    if (!weather?.current) return null;
    const { relative_humidity_2m: hum, precipitation: rain, wind_speed_10m: wind } = weather.current;
    const nextRain = weather.daily?.precipitation_sum?.[1] || 0;
    if (rain > 0.5 || nextRain > 5) {
      return { level: "red", title: "Tahadhari ya Mvua", text: "Mvua inatarajiwa. Usipulizie dawa leo; hakikisha mifereji iko wazi." };
    }
    if (hum >= 80) {
      return { level: "yellow", title: "Hatari ya Bweni (Mildew)", text: `Unyevunyevu uko juu (${hum}%). Kagua maua na panga kupulizia dawa.` };
    }
    if (wind > 18) {
      return { level: "yellow", title: "Upepo Mkali", text: `Upepo ni ${wind} km/h. Sitisha kupulizia dawa.` };
    }
    return { level: "green", title: "Hali ya Hewa ni Nzuri", text: "Inafaa kwa palizi, kupogoa, ukaguzi, au kupulizia dawa asubuhi/jioni." };
  }, [weather]);

  const finance = useMemo(() => {
    const exp = data.transactions.filter((t) => t.type === "expense").reduce((s, t) => s + Number(t.amount || 0), 0);
    const taskCost = data.tasks.reduce((s, t) => s + Number(t.actualCost || 0), 0);
    const totalExpenses = exp + taskCost;
    const totalSales = data.transactions.filter((t) => t.type === "sale").reduce((s, t) => s + Number(t.amount || 0), 0);
    const totalKg = data.transactions.filter((t) => t.type === "sale").reduce((s, t) => s + Number(t.kg || 0), 0);
    return { totalExpenses, totalSales, totalKg, profit: totalSales - totalExpenses };
  }, [data.transactions, data.tasks]);

  const completedTasks = data.tasks.filter((t) => t.status === "Imekamilika").length;
  const nextTask = data.tasks.find((t) => t.status !== "Imekamilika");

  const ownerReportText = useMemo(() => {
    return [
      `RIPOTI YA MENEJA — ${data.farm.name.toUpperCase()}`,
      `Eneo: ${data.farm.locationName} | Ukubwa: ${data.farm.acres} Ekari (${data.farm.trees} miti)`,
      `Shughuli: ${completedTasks}/${data.tasks.length} zimekamilika`,
      `Gharama: ${formatTZS(finance.totalExpenses)}`,
      `Mauzo: ${formatTZS(finance.totalSales)} (${finance.totalKg} kg)`,
      `Faida/Hasara: ${formatTZS(finance.profit)}`,
      advisory ? `Hali ya Hewa: ${advisory.title} — ${advisory.text}` : "",
    ]
      .filter(Boolean)
      .join("\n");
  }, [data.farm, data.tasks.length, completedTasks, finance, advisory]);

  const handleCopyReport = async () => {
    try {
      await navigator.clipboard.writeText(ownerReportText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  };

  const tabs = [
    { id: "home", label: sw ? "Nyumbani" : "Home", icon: Home },
    { id: "manager", label: sw ? "Meneja" : "Manager", icon: Briefcase },
    { id: "tasks", label: sw ? "Ratiba" : "Tasks", icon: CalendarDays },
    { id: "weather", label: sw ? "Hewa" : "Weather", icon: CloudSun },
    { id: "logs", label: sw ? "Ukuaji" : "Growth", icon: Sprout },
    { id: "finance", label: sw ? "Fedha" : "Finance", icon: Wallet },
    { id: "farm", label: sw ? "Shamba" : "Farm", icon: MapPin },
  ];

  const dockTabs = tabs.filter((t) => t.id !== "farm");

  return (
    <>
      <style>{FARM_THEME_CSS}</style>
      <div className="fl-shell">
        <header className="fl-top">
          <div className="fl-top-inner">
            <div>
              <div className="fl-greet-sub">{sw ? "Karibu, Msimamizi" : "Welcome, Manager"}</div>
              <div className="fl-greet-title">KoroshoPro OS</div>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <button
                className={`fl-manager-btn ${tab === "manager" ? "active" : ""}`}
                onClick={() => setTab("manager")}
              >
                <Briefcase size={14} /> {sw ? "Meneja" : "Manager"}
              </button>
              <button className="fl-pill-btn no-print" onClick={() => window.print()}>
                <Printer size={14} /> PDF
              </button>
              <button
                className="fl-pill-btn"
                onClick={() => setData((p) => ({ ...p, lang: p.lang === "sw" ? "en" : "sw" }))}
              >
                <Globe size={14} /> {sw ? "EN" : "SW"}
              </button>
              <button className="fl-avatar" onClick={() => setTab("farm")} title="Shamba">
                <User size={19} />
              </button>
            </div>
          </div>
          <nav className="fl-desktop-tabs">
            {tabs.map((t) => {
              const Icon = t.icon;
              return (
                <button key={t.id} onClick={() => setTab(t.id)} className={`fl-dtab ${tab === t.id ? "active" : ""}`}>
                  <Icon size={15} /> {t.label}
                </button>
              );
            })}
          </nav>
        </header>

        <main className="fl-container">
          {tab === "manager" && (
            <>
              <div className="fl-card" style={{ borderColor: "var(--green)", background: "var(--green-soft)" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
                  <div>
                    <span className="fl-tag"><Sparkles size={11} style={{ display: "inline", marginRight: 4 }} />MENEJA WA SHAMBA</span>
                    <div style={{ fontWeight: 900, fontSize: 18, marginTop: 6, color: "var(--green-dark)" }}>
                      {sw ? "Uchambuzi na Maamuzi ya Shamba" : "Farm Manager Brief"}
                    </div>
                    <div style={{ fontSize: 12.5, color: "var(--muted)" }}>
                      {data.farm.name} • {data.farm.locationName}
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: 8 }}>
                    <button className="fl-btn" onClick={handleCopyReport}>
                      {copied ? <Check size={15} /> : <Copy size={15} />}
                      {copied ? "Imenakiliwa" : "Nakili Ripoti"}
                    </button>
                    <button className="fl-btn-outline" onClick={() => window.print()}>
                      <Printer size={15} /> Chapisha
                    </button>
                  </div>
                </div>
              </div>

              {advisory && (
                <div className={`fl-alert ${advisory.level}`}>
                  <AlertTriangle size={19} style={{ flexShrink: 0, marginTop: 1 }} />
                  <div>
                    <div style={{ fontWeight: 800 }}>{advisory.title}</div>
                    <div style={{ marginTop: 2 }}>{advisory.text}</div>
                  </div>
                </div>
              )}

              <div className="fl-grid-3">
                <div className="fl-card">
                  <div style={{ fontSize: 12, color: "var(--muted)", fontWeight: 700 }}>SHUGHULI INAYOFUATA</div>
                  <div style={{ fontWeight: 800, fontSize: 15, marginTop: 6 }}>
                    {nextTask ? nextTask.title : "Shughuli zote zimekamilika!"}
                  </div>
                  {nextTask && <span className="fl-tag">{nextTask.month} • {formatTZS(nextTask.budget)}</span>}
                </div>
                <div className="fl-card">
                  <div style={{ fontSize: 12, color: "var(--muted)", fontWeight: 700 }}>HALI YA BAJETI</div>
                  <div style={{ fontWeight: 900, fontSize: 17, marginTop: 6, color: finance.profit >= 0 ? "var(--green)" : "#dc2626" }}>
                    {formatTZS(finance.profit)}
                  </div>
                  <div style={{ fontSize: 12, color: "var(--muted)", marginTop: 4 }}>
                    Gharama: {formatTZS(finance.totalExpenses)} | Mauzo: {formatTZS(finance.totalSales)}
                  </div>
                </div>
                <div className="fl-card">
                  <div style={{ fontSize: 12, color: "var(--muted)", fontWeight: 700 }}>RIPOTI YA MENEJA (WHATSAPP)</div>
                  <pre style={{ fontSize: 11.5, whiteSpace: "pre-wrap", marginTop: 6, color: "var(--ink)", fontFamily: "inherit" }}>
                    {ownerReportText}
                  </pre>
                </div>
              </div>
            </>
          )}

          {tab === "home" && (
            <>
              <div className="fl-banner">
                <span className="fl-banner-badge">KOROSHO ONE STOP • {data.farm.locationName}</span>
                <div className="fl-banner-card">
                  <div>
                    <div style={{ fontWeight: 800, fontSize: 14, color: "var(--green-dark)" }}>{data.farm.name}</div>
                    <div style={{ fontSize: 12, color: "var(--muted)" }}>{data.farm.acres} Ekari • {data.farm.trees} Mikorosho • {data.farm.variety}</div>
                  </div>
                  <button className="fl-pill-btn" onClick={() => setTab("weather")}>
                    {weather?.current ? `${weather.current.temperature_2m}°C` : "Hewa"}
                  </button>
                </div>
              </div>

              {advisory && (
                <div className={`fl-alert ${advisory.level}`}>
                  <AlertTriangle size={19} style={{ flexShrink: 0, marginTop: 1 }} />
                  <div>
                    <div style={{ fontWeight: 800 }}>{advisory.title}</div>
                    <div style={{ marginTop: 2 }}>{advisory.text}</div>
                  </div>
                </div>
              )}

              <div className="fl-grid-2">
                <div className="fl-stat-white" onClick={() => setTab("finance")} style={{ cursor: "pointer" }}>
                  <Wallet size={28} color="#4c8c38" />
                  <div style={{ fontSize: 18, fontWeight: 900, color: "#1f2937" }}>{formatTZS(finance.totalExpenses)}</div>
                  <div style={{ fontSize: 12, color: "var(--muted)", fontWeight: 700 }}>{sw ? "Gharama za Uzalishaji" : "Production Costs"}</div>
                  <span className="fl-circle-arrow dark"><ChevronRight size={17} /></span>
                </div>
                <div className="fl-stat-green" onClick={() => setTab("finance")} style={{ cursor: "pointer" }}>
                  <TrendingUp size={28} color="#ffffff" />
                  <div style={{ fontSize: 18, fontWeight: 900 }}>{formatTZS(finance.totalSales)}</div>
                  <div style={{ fontSize: 12, fontWeight: 700, opacity: 0.92 }}>{sw ? "Mauzo" : "Sales"} ({finance.totalKg} kg)</div>
                  <span className="fl-circle-arrow light"><ChevronRight size={17} /></span>
                </div>
              </div>

              <div className="fl-list-card" onClick={() => setTab("tasks")} style={{ cursor: "pointer" }}>
                <div>
                  <div style={{ fontWeight: 800, fontSize: 15 }}>{sw ? "Maendeleo ya Shughuli za Shamba" : "Farm Activities Progress"}</div>
                  <span className="fl-tag">{completedTasks} / {data.tasks.length} Zimekamilika</span>
                </div>
                <span className="fl-circle-arrow dark"><ChevronRight size={17} /></span>
              </div>

              <div className="fl-list-card" onClick={() => setTab("manager")} style={{ cursor: "pointer" }}>
                <div>
                  <div style={{ fontWeight: 800, fontSize: 15 }}>{sw ? "Fungua Dashibodi ya Meneja" : "Open Manager Brief"}</div>
                  <div style={{ fontSize: 12.5, color: "var(--muted)", marginTop: 2 }}>
                    {sw ? "Uchambuzi, hatua inayofuata, na ripoti ya mmiliki" : "Analysis, next step, and owner report"}
                  </div>
                </div>
                <span className="fl-circle-arrow dark"><ChevronRight size={17} /></span>
              </div>
            </>
          )}

          {tab === "tasks" && (
            <>
              <form
                className="fl-card no-print"
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!newTask.title.trim()) return;
                  setData((p) => ({
                    ...p,
                    tasks: [...p.tasks, { id: "t" + Date.now(), month: newTask.month, title: newTask.title, budget: Number(newTask.budget) || 0, actualCost: 0, status: "Haijaanza", notes: newTask.notes }],
                  }));
                  setNewTask({ month: "Julai", title: "", budget: "", notes: "" });
                }}
              >
                <div style={{ fontWeight: 800, marginBottom: 10 }}>{sw ? "Ongeza Shughuli Mpya" : "Add Activity"}</div>
                <div className="fl-grid-3" style={{ marginBottom: 10 }}>
                  <input className="fl-input" placeholder="Mwezi" value={newTask.month} onChange={(e) => setNewTask({ ...newTask, month: e.target.value })} />
                  <input className="fl-input" placeholder="Shughuli..." value={newTask.title} onChange={(e) => setNewTask({ ...newTask, title: e.target.value })} required />
                  <input className="fl-input" type="number" placeholder="Bajeti (TZS)" value={newTask.budget} onChange={(e) => setNewTask({ ...newTask, budget: e.target.value })} />
                </div>
                <button className="fl-btn" type="submit"><Plus size={16} /> {sw ? "Hifadhi" : "Save"}</button>
              </form>

              {data.tasks.map((task) => (
                <div key={task.id} className="fl-card">
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 8 }}>
                    <div>
                      <span className="fl-tag">{task.month}</span>
                      <div style={{ fontWeight: 800, fontSize: 15, marginTop: 6 }}>{task.title}</div>
                      <div style={{ fontSize: 12.5, color: "var(--muted)", marginTop: 2 }}>{task.notes}</div>
                    </div>
                    <button className="fl-pill-btn no-print" onClick={() => setData((p) => ({ ...p, tasks: p.tasks.filter((t) => t.id !== task.id) }))}>
                      <Trash2 size={14} color="#dc2626" />
                    </button>
                  </div>
                  <div className="fl-grid-3" style={{ marginTop: 12 }}>
                    <select
                      className="fl-select"
                      value={task.status}
                      onChange={(e) => setData((p) => ({ ...p, tasks: p.tasks.map((t) => (t.id === task.id ? { ...t, status: e.target.value } : t)) }))}
                    >
                      <option value="Haijaanza">Haijaanza</option>
                      <option value="Inaendelea">Inaendelea</option>
                      <option value="Imekamilika">Imekamilika</option>
                    </select>
                    <div className="fl-input" style={{ background: "#f9fafb", fontWeight: 700 }}>Bajeti: {formatTZS(task.budget)}</div>
                    <input
                      className="fl-input"
                      type="number"
                      placeholder="Gharama halisi (TZS)"
                      value={task.actualCost || ""}
                      onChange={(e) => setData((p) => ({ ...p, tasks: p.tasks.map((t) => (t.id === task.id ? { ...t, actualCost: Number(e.target.value) || 0 } : t)) }))}
                    />
                  </div>
                </div>
              ))}
            </>
          )}

          {tab === "weather" && (
            <>
              <div className="fl-card" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
                <div>
                  <div style={{ fontWeight: 800, fontSize: 16 }}>{data.farm.locationName}</div>
                  <div style={{ fontSize: 12, color: "var(--muted)" }}>Open-Meteo Live Forecast</div>
                </div>
                <button className="fl-btn" onClick={() => fetchWeather(data.farm.lat, data.farm.lon)} disabled={loadingW}>
                  <RefreshCw size={15} /> {sw ? "Sasisha" : "Refresh"}
                </button>
              </div>
              {weather?.current && (
                <>
                  <div className="fl-grid-2">
                    <div className="fl-stat-white"><Thermometer size={24} color="#4c8c38" /><strong>{weather.current.temperature_2m}°C</strong><span>Joto</span></div>
                    <div className="fl-stat-green"><Droplets size={24} /><strong>{weather.current.relative_humidity_2m}%</strong><span>Unyevunyevu</span></div>
                    <div className="fl-stat-green"><Wind size={24} /><strong>{weather.current.wind_speed_10m} km/h</strong><span>Upepo</span></div>
                    <div className="fl-stat-white"><CloudSun size={24} color="#4c8c38" /><strong>{weather.current.precipitation} mm</strong><span>Mvua</span></div>
                  </div>
                  {advisory && <div className={`fl-alert ${advisory.level}`}><AlertTriangle size={18} /><div><strong>{advisory.title}</strong><div>{advisory.text}</div></div></div>}
                </>
              )}
            </>
          )}

          {tab === "logs" && (
            <>
              <form
                className="fl-card"
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!newLog.note.trim()) return;
                  setData((p) => ({ ...p, logs: [{ id: "l" + Date.now(), ...newLog }, ...p.logs] }));
                  setNewLog({ ...newLog, note: "" });
                }}
              >
                <div style={{ fontWeight: 800, marginBottom: 10 }}>Smart Daily Log (Ukuaji & Afya)</div>
                <div className="fl-grid-3" style={{ marginBottom: 10 }}>
                  <input className="fl-input" type="date" value={newLog.date} onChange={(e) => setNewLog({ ...newLog, date: e.target.value })} />
                  <select className="fl-select" value={newLog.stage} onChange={(e) => setNewLog({ ...newLog, stage: e.target.value })}>
                    <option>Ukuaji wa Majani</option>
                    <option>Kuchanua Maua</option>
                    <option>Matunda Machanga</option>
                    <option>Ukomavu & Kuvuna</option>
                  </select>
                  <select className="fl-select" value={newLog.health} onChange={(e) => setNewLog({ ...newLog, health: e.target.value })}>
                    <option>Nzuri</option>
                    <option>Wastani (Inahitaji Ukaguzi)</option>
                    <option>Hatari (Wadudu/Ugonjwa)</option>
                  </select>
                </div>
                <textarea className="fl-textarea" rows={2} placeholder="Andika ulichokiona shambani..." value={newLog.note} onChange={(e) => setNewLog({ ...newLog, note: e.target.value })} required style={{ marginBottom: 10 }} />
                <button className="fl-btn" type="submit"><CheckCircle2 size={16} /> Hifadhi Ripoti</button>
              </form>
              {data.logs.map((l) => (
                <div key={l.id} className="fl-list-card">
                  <div>
                    <div style={{ fontWeight: 800 }}>{l.date} • {l.stage}</div>
                    <div style={{ fontSize: 13, color: "var(--muted)", marginTop: 2 }}>{l.note}</div>
                  </div>
                  <span className="fl-tag">{l.health}</span>
                </div>
              ))}
            </>
          )}

          {tab === "finance" && (
            <>
              <form
                className="fl-card no-print"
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
              >
                <div className="fl-grid-2" style={{ marginBottom: 10 }}>
                  <button type="button" className={newTx.type === "expense" ? "fl-btn" : "fl-btn-outline"} onClick={() => setNewTx({ ...newTx, type: "expense" })}>
                    <TrendingDown size={15} /> Matumizi
                  </button>
                  <button type="button" className={newTx.type === "sale" ? "fl-btn" : "fl-btn-outline"} onClick={() => setNewTx({ ...newTx, type: "sale" })}>
                    <TrendingUp size={15} /> Mauzo
                  </button>
                </div>
                <div className="fl-grid-3" style={{ marginBottom: 10 }}>
                  <input className="fl-input" type="date" value={newTx.date} onChange={(e) => setNewTx({ ...newTx, date: e.target.value })} />
                  {newTx.type === "expense" ? (
                    <>
                      <select className="fl-select" value={newTx.category} onChange={(e) => setNewTx({ ...newTx, category: e.target.value })}>
                        <option>Vibaru / Wafanyakazi</option>
                        <option>Dawa & Pembejeo</option>
                        <option>Magunia & Vifungashio</option>
                        <option>Usafiri & Mafuta</option>
                      </select>
                      <input className="fl-input" type="number" placeholder="Kiasi (TZS)" value={newTx.amount} onChange={(e) => setNewTx({ ...newTx, amount: e.target.value })} required />
                    </>
                  ) : (
                    <>
                      <input className="fl-input" type="number" placeholder="Kilo (kg)" value={newTx.kg} onChange={(e) => setNewTx({ ...newTx, kg: e.target.value })} required />
                      <input className="fl-input" type="number" placeholder="Bei / kg (TZS)" value={newTx.pricePerKg} onChange={(e) => setNewTx({ ...newTx, pricePerKg: e.target.value })} required />
                    </>
                  )}
                </div>
                <input className="fl-input" placeholder="Maelezo..." value={newTx.description} onChange={(e) => setNewTx({ ...newTx, description: e.target.value })} style={{ marginBottom: 10 }} />
                <button className="fl-btn" type="submit">Hifadhi Kwenye Leja</button>
              </form>

              {data.transactions.map((tx) => (
                <div key={tx.id} className="fl-list-card">
                  <div>
                    <div style={{ fontWeight: 800 }}>{tx.type === "sale" ? `Mauzo: ${tx.kg} kg × ${formatTZS(tx.pricePerKg)}` : tx.category}</div>
                    <div style={{ fontSize: 12, color: "var(--muted)" }}>{tx.date} {tx.description ? `• ${tx.description}` : ""}</div>
                  </div>
                  <strong style={{ color: tx.type === "sale" ? "var(--green)" : "#dc2626" }}>
                    {tx.type === "sale" ? "+" : "-"}{formatTZS(tx.amount)}
                  </strong>
                </div>
              ))}
            </>
          )}

          {tab === "farm" && (
            <div className="fl-card">
              <div style={{ fontWeight: 800, fontSize: 16, marginBottom: 12 }}>Taarifa za Shamba</div>
              <div className="fl-grid-3">
                <input className="fl-input" value={data.farm.name} onChange={(e) => setData((p) => ({ ...p, farm: { ...p.farm, name: e.target.value } }))} placeholder="Jina la shamba" />
                <select
                  className="fl-select"
                  value={data.farm.locationName}
                  onChange={(e) => {
                    const loc = LOCATIONS.find((l) => l.name === e.target.value);
                    if (loc) setData((p) => ({ ...p, farm: { ...p.farm, locationName: loc.name, lat: loc.lat, lon: loc.lon } }));
                  }}
                >
                  {LOCATIONS.map((l) => <option key={l.name} value={l.name}>{l.name}</option>)}
                </select>
                <input className="fl-input" type="number" value={data.farm.acres} onChange={(e) => setData((p) => ({ ...p, farm: { ...p.farm, acres: Number(e.target.value) } }))} placeholder="Ekari" />
                <input className="fl-input" type="number" value={data.farm.trees} onChange={(e) => setData((p) => ({ ...p, farm: { ...p.farm, trees: Number(e.target.value) } }))} placeholder="Idadi ya mikorosho" />
                <input className="fl-input" value={data.farm.variety} onChange={(e) => setData((p) => ({ ...p, farm: { ...p.farm, variety: e.target.value } }))} placeholder="Aina ya miche" />
                <input className="fl-input" value={data.farm.treeAge} onChange={(e) => setData((p) => ({ ...p, farm: { ...p.farm, treeAge: e.target.value } }))} placeholder="Umri wa miti" />
              </div>
            </div>
          )}
        </main>

        <div className="fl-dock-wrap">
          <nav className="fl-dock">
            {dockTabs.map((t) => {
              const Icon = t.icon;
              return (
                <button key={t.id} onClick={() => setTab(t.id)} className={`fl-dock-btn ${tab === t.id ? "active" : ""}`}>
                  <Icon size={18} />
                  <span>{t.label}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </div>
    </>
  );
}
