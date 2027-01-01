import React, { useState, useEffect, useMemo } from "react";
import {
  LayoutDashboard,
  CalendarDays,
  CloudSun,
  Sprout,
  Wallet,
  MapPin,
  Plus,
  CheckCircle2,
  Clock,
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
} from "lucide-react";

const STORAGE_KEY = "koroshopros_os_v1";

// Mikoa/Maeneo maarufu ya korosho Tanzania kwa ajili ya hali ya hewa
const LOCATIONS = [
  { name: "Mtwara (Masasi / Newala)", lat: -10.7167, lon: 38.8 },
  { name: "Lindi (Nachingwea / Ruangwa)", lat: -10.3725, lon: 38.7625 },
  { name: "Pwani (Kibaha / Rufiji / Kisarawe)", lat: -6.7667, lon: 38.9167 },
  { name: "Ruvuma (Tunduru)", lat: -11.0667, lon: 37.35 },
  { name: "Dodoma (Kongwa)", lat: -6.2, lon: 36.4167 },
  { name: "Tanga (Handeni / Korogwe)", lat: -5.4333, lon: 38.0167 },
];

// Ratiba ya awali ya korosho (Januari - Desemba)
const DEFAULT_TASKS = [
  {
    id: "t1",
    month: "Januari - Februari",
    title: "Usafi wa shamba & Kupogoa (Pruning)",
    budget: 250000,
    actualCost: 0,
    status: "Haijaanza",
    notes: "Ondoa matawi makavu, magonjwa, na magugu kuzunguka shina.",
  },
  {
    id: "t2",
    month: "Machi - Aprili",
    title: "Kufyeka magugu & Kutengeneza mifereji ya maji",
    budget: 180000,
    actualCost: 0,
    status: "Haijaanza",
    notes: "Hakikisha maji ya mvua hayatuami kwenye mikorosho.",
  },
  {
    id: "t3",
    month: "Mei - Juni",
    title: "Palizi kabla ya maua & Ukaguzi wa wadudu",
    budget: 200000,
    actualCost: 0,
    status: "Haijaanza",
    notes: "Kagua wadudu wa Helopeltis na kuanza maandalizi ya dawa.",
  },
  {
    id: "t4",
    month: "Julai - Agosti",
    title: "Kupulizia dawa ya ukungu/bweni (Awamu 1 & 2)",
    budget: 450000,
    actualCost: 0,
    status: "Haijaanza",
    notes: "Tumia Sulphur au Fungicide iliyopendekezwa asubuhi/jioni.",
  },
  {
    id: "t5",
    month: "Septemba",
    title: "Kupulizia dawa awamu ya mwisho & Kusafisha chini ya miti",
    budget: 300000,
    actualCost: 0,
    status: "Haijaanza",
    notes: "Andaa eneo safi chini ya mikorosho kwa ajili ya kuokota.",
  },
  {
    id: "t6",
    month: "Oktoba - Desemba",
    title: "Kuvuna, kuokota, kuanika & kupeleka mnadani (AMCOS)",
    budget: 400000,
    actualCost: 0,
    status: "Haijaanza",
    notes: "Anika korosho kwenye unyevu unaofaa (<10%) na panga kwenye magunia.",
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

  // Forms state
  const [newTask, setNewTask] = useState({
    month: "Julai",
    title: "",
    budget: "",
    notes: "",
  });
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
    } catch (e) {
      console.error("Failed to save:", e);
    }
  }, [data]);

  // Vuta hali ya hewa kutoka Open-Meteo
  const fetchWeather = async (lat, lon) => {
    setWeatherLoading(true);
    setWeatherError("");
    try {
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,precipitation,wind_speed_10m&daily=temperature_2m_max,temperature_2m_min,precipitation_sum&timezone=auto&forecast_days=5`;
      const res = await fetch(url);
      if (!res.ok) throw new Error("Imeshindwa kupata data ya hewa.");
      const json = await res.json();
      setWeather(json);
    } catch (err) {
      setWeatherError(
        sw
          ? "Mtandao haupatikani kwa sasa. Unganisha intaneti kupata hali ya hewa."
          : "Network unavailable. Connect to internet for live weather."
      );
    } finally {
      setWeatherLoading(false);
    }
  };

  useEffect(() => {
    fetchWeather(data.farm.lat, data.farm.lon);
  }, [data.farm.lat, data.farm.lon]);

  // Ushauri wa kiakili kulingana na hali ya hewa ya korosho
  const advisory = useMemo(() => {
    if (!weather?.current) return null;
    const { relative_humidity_2m: hum, precipitation: rain, wind_speed_10m: wind } =
      weather.current;
    const nextRain = weather.daily?.precipitation_sum?.[1] || 0;

    if (rain > 0.5 || nextRain > 5) {
      return {
        level: "red",
        title: sw ? "Tahadhari ya Mvua" : "Rain Alert",
        text: sw
          ? "Kuna mvua sasa au inatarajiwa hivi karibuni. USIPULIZIE dawa leo ili isioshwe. Hakikisha mifereji ya maji iko wazi."
          : "Rain detected or expected soon. Avoid spraying pesticides/fungicides today to prevent wash-off.",
      };
    }
    if (hum >= 80) {
      return {
        level: "yellow",
        title: sw ? "Hatari ya Bweni (Powdery Mildew)" : "Powdery Mildew Risk",
        text: sw
          ? `Unyevunyevu uko juu (${hum}%). Hali hii huchochea ugonjwa wa ukungu kwenye maua na machipukizi. Kagua shamba na panga kupulizia dawa ya Sulphur/Fungicide.`
          : `Humidity is high (${hum}%). This increases fungal/mildew risk on flowers and shoots. Inspect and schedule spraying.`,
      };
    }
    if (wind > 18) {
      return {
        level: "yellow",
        title: sw ? "Upepo Mkali" : "High Wind Warning",
        text: sw
          ? `Upepo ni ${wind} km/h. Epuka kupulizia dawa sasa hivi kwani dawa itapeperushwa na haitafikia miti vizuri.`
          : `Wind speed is ${wind} km/h. Delay spraying to avoid drift.`,
      };
    }
    return {
      level: "green",
      title: sw ? "Hali ya Hewa ni Nzuri" : "Good Weather Conditions",
      text: sw
        ? "Hali inaruhusu shughuli za shamba kama palizi, kupogoa, ukaguzi wa miti, au kupulizia dawa asubuhi/jioni."
        : "Conditions are favorable for weeding, pruning, scouting, or spraying.",
    };
  }, [weather, sw]);

  // Hesabu za fedha
  const finance = useMemo(() => {
    const expenses = data.transactions
      .filter((t) => t.type === "expense")
      .reduce((sum, t) => sum + Number(t.amount || 0), 0);
    const taskActuals = data.tasks.reduce(
      (sum, t) => sum + Number(t.actualCost || 0),
      0
    );
    const totalExpenses = expenses + taskActuals;
    const totalSales = data.transactions
      .filter((t) => t.type === "sale")
      .reduce((sum, t) => sum + Number(t.amount || 0), 0);
    const totalKg = data.transactions
      .filter((t) => t.type === "sale")
      .reduce((sum, t) => sum + Number(t.kg || 0), 0);
    const profit = totalSales - totalExpenses;
    const costPerKg = totalKg > 0 ? totalExpenses / totalKg : 0;
    return { totalExpenses, totalSales, totalKg, profit, costPerKg };
  }, [data.transactions, data.tasks]);

  const completedTasks = data.tasks.filter(
    (t) => t.status === "Imekamilika"
  ).length;

  // Actions
  const handleAddTask = (e) => {
    e.preventDefault();
    if (!newTask.title.trim()) return;
    setData((prev) => ({
      ...prev,
      tasks: [
        ...prev.tasks,
        {
          id: "t" + Date.now(),
          month: newTask.month,
          title: newTask.title,
          budget: Number(newTask.budget) || 0,
          actualCost: 0,
          status: "Haijaanza",
          notes: newTask.notes,
        },
      ],
    }));
    setNewTask({ month: "Julai", title: "", budget: "", notes: "" });
  };

  const updateTask = (id, patch) => {
    setData((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) => (t.id === id ? { ...t, ...patch } : t)),
    }));
  };

  const deleteTask = (id) => {
    setData((prev) => ({
      ...prev,
      tasks: prev.tasks.filter((t) => t.id !== id),
    }));
  };

  const handleAddLog = (e) => {
    e.preventDefault();
    if (!newLog.note.trim()) return;
    setData((prev) => ({
      ...prev,
      logs: [{ id: "l" + Date.now(), ...newLog }, ...prev.logs],
    }));
    setNewLog({ ...newLog, note: "" });
  };

  const handleAddTx = (e) => {
    e.preventDefault();
    const isSale = newTx.type === "sale";
    const amount = isSale
      ? Number(newTx.kg || 0) * Number(newTx.pricePerKg || 0)
      : Number(newTx.amount || 0);
    if (amount <= 0) return;
    setData((prev) => ({
      ...prev,
      transactions: [
        {
          id: "tx" + Date.now(),
          ...newTx,
          amount,
          kg: isSale ? Number(newTx.kg || 0) : 0,
          pricePerKg: isSale ? Number(newTx.pricePerKg || 0) : 0,
        },
        ...prev.transactions,
      ],
    }));
    setNewTx({
      ...newTx,
      description: "",
      amount: "",
      kg: "",
      pricePerKg: "",
    });
  };

  const handleLocationChange = (locName) => {
    const loc = LOCATIONS.find((l) => l.name === locName);
    if (!loc) return;
    setData((prev) => ({
      ...prev,
      farm: { ...prev.farm, locationName: loc.name, lat: loc.lat, lon: loc.lon },
    }));
  };

  const navItems = [
    { id: "dashboard", label: sw ? "Dashibodi" : "Dashboard", icon: LayoutDashboard },
    { id: "tasks", label: sw ? "Ratiba" : "Calendar", icon: CalendarDays },
    { id: "weather", label: sw ? "Hali ya Hewa" : "Weather", icon: CloudSun },
    { id: "logs", label: sw ? "Ukuaji" : "Growth", icon: Sprout },
    { id: "finance", label: sw ? "Fedha & Mauzo" : "Finance", icon: Wallet },
    { id: "farm", label: sw ? "Shamba" : "Farm", icon: MapPin },
  ];

  return (
    <div className="min-h-screen bg-stone-50 text-stone-900 pb-20 md:pb-8 font-sans">
      {/* Header */}
      <header className="bg-emerald-900 text-white sticky top-0 z-20 shadow-md print:hidden">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
          <div>
            <h1 className="text-lg font-bold tracking-tight flex items-center gap-2">
              <Sprout className="w-5 h-5 text-amber-400" />
              KoroshoPro OS
            </h1>
            <p className="text-xs text-emerald-200">{data.farm.name} • {data.farm.locationName}</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => window.print()}
              className="p-2 rounded-lg bg-emerald-800 hover:bg-emerald-700 transition"
              title="Chapisha Ripoti"
            >
              <Printer className="w-4 h-4" />
            </button>
            <button
              onClick={() =>
                setData((prev) => ({
                  ...prev,
                  lang: prev.lang === "sw" ? "en" : "sw",
                }))
              }
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-800 hover:bg-emerald-700 text-xs font-medium"
            >
              <Globe className="w-3.5 h-3.5" />
              {sw ? "EN" : "SW"}
            </button>
          </div>
        </div>
        {/* Desktop Nav */}
        <nav className="hidden md:flex max-w-5xl mx-auto px-4 gap-1 border-t border-emerald-800">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 transition ${
                  active
                    ? "border-amber-400 text-white"
                    : "border-transparent text-emerald-200 hover:text-white"
                }`}
              >
                <Icon className="w-4 h-4" />
                {item.label}
              </button>
            );
          })}
        </nav>
      </header>

      {/* Main Content */}
      <main className="max-w-5xl mx-auto px-4 py-5 space-y-5">
        {/* 1. DASHBOARD */}
        {activeTab === "dashboard" && (
          <div className="space-y-5">
            {advisory && (
              <div
                className={`p-4 rounded-xl border flex gap-3 items-start ${
                  advisory.level === "red"
                    ? "bg-red-50 border-red-200 text-red-900"
                    : advisory.level === "yellow"
                    ? "bg-amber-50 border-amber-200 text-amber-900"
                    : "bg-emerald-50 border-emerald-200 text-emerald-900"
                }`}
              >
                <AlertTriangle className="w-5 h-5 mt-0.5 shrink-0" />
                <div>
                  <h3 className="font-semibold text-sm">{advisory.title}</h3>
                  <p className="text-xs mt-1 leading-relaxed">{advisory.text}</p>
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <div className="bg-white p-4 rounded-xl border border-stone-200 shadow-sm">
                <p className="text-xs text-stone-500">{sw ? "Gharama Zote" : "Total Costs"}</p>
                <p className="text-base md:text-lg font-bold text-red-700 mt-1">
                  {formatTZS(finance.totalExpenses)}
                </p>
              </div>
              <div className="bg-white p-4 rounded-xl border border-stone-200 shadow-sm">
                <p className="text-xs text-stone-500">{sw ? "Mauzo Yote" : "Total Sales"}</p>
                <p className="text-base md:text-lg font-bold text-emerald-700 mt-1">
                  {formatTZS(finance.totalSales)}
                </p>
              </div>
              <div className="bg-white p-4 rounded-xl border border-stone-200 shadow-sm">
                <p className="text-xs text-stone-500">{sw ? "Faida / Hasara" : "Profit / Loss"}</p>
                <p
                  className={`text-base md:text-lg font-bold mt-1 flex items-center gap-1 ${
                    finance.profit >= 0 ? "text-emerald-700" : "text-red-700"
                  }`}
                >
                  {finance.profit >= 0 ? (
                    <TrendingUp className="w-4 h-4" />
                  ) : (
                    <TrendingDown className="w-4 h-4" />
                  )}
                  {formatTZS(finance.profit)}
                </p>
              </div>
              <div className="bg-white p-4 rounded-xl border border-stone-200 shadow-sm">
                <p className="text-xs text-stone-500">{sw ? "Shughuli Zilizokamilika" : "Tasks Done"}</p>
                <p className="text-base md:text-lg font-bold text-stone-900 mt-1">
                  {completedTasks} / {data.tasks.length}
                </p>
              </div>
            </div>

            <div className="bg-white p-4 rounded-xl border border-stone-200 shadow-sm">
              <div className="flex items-center justify-between mb-3">
                <h2 className="font-bold text-sm">
                  {sw ? "Muhtasari wa Shamba" : "Farm Summary"}
                </h2>
                <button
                  onClick={() => setActiveTab("farm")}
                  className="text-xs text-emerald-700 font-medium"
                >
                  {sw ? "Hariri" : "Edit"}
                </button>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
                <div className="bg-stone-50 p-2.5 rounded-lg">
                  <span className="text-stone-500 block">{sw ? "Ukubwa" : "Size"}</span>
                  <span className="font-semibold">{data.farm.acres} Ekari</span>
                </div>
                <div className="bg-stone-50 p-2.5 rounded-lg">
                  <span className="text-stone-500 block">{sw ? "Mikorosho" : "Trees"}</span>
                  <span className="font-semibold">{data.farm.trees} Miti</span>
                </div>
                <div className="bg-stone-50 p-2.5 rounded-lg">
                  <span className="text-stone-500 block">{sw ? "Aina" : "Variety"}</span>
                  <span className="font-semibold">{data.farm.variety}</span>
                </div>
                <div className="bg-stone-50 p-2.5 rounded-lg">
                  <span className="text-stone-500 block">{sw ? "Gharama / kg" : "Cost / kg"}</span>
                  <span className="font-semibold">
                    {finance.totalKg > 0 ? formatTZS(finance.costPerKg) : "-"}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 2. TASKS / CALENDAR */}
        {activeTab === "tasks" && (
          <div className="space-y-4">
            <form
              onSubmit={handleAddTask}
              className="bg-white p-4 rounded-xl border border-stone-200 shadow-sm space-y-3 print:hidden"
            >
              <h2 className="font-bold text-sm flex items-center gap-2">
                <Plus className="w-4 h-4 text-emerald-700" />
                {sw ? "Ongeza Shughuli Mpya" : "Add New Activity"}
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <input
                  type="text"
                  placeholder={sw ? "Mwezi (mf. Julai)" : "Month"}
                  value={newTask.month}
                  onChange={(e) => setNewTask({ ...newTask, month: e.target.value })}
                  className="border rounded-lg px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  placeholder={sw ? "Jina la shughuli..." : "Activity title..."}
                  value={newTask.title}
                  onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                  className="border rounded-lg px-3 py-2 text-sm"
                  required
                />
                <input
                  type="number"
                  placeholder={sw ? "Bajeti (TZS)" : "Budget (TZS)"}
                  value={newTask.budget}
                  onChange={(e) => setNewTask({ ...newTask, budget: e.target.value })}
                  className="border rounded-lg px-3 py-2 text-sm"
                />
              </div>
              <button
                type="submit"
                className="bg-emerald-800 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg text-sm font-medium"
              >
                {sw ? "Hifadhi Shughuli" : "Save Activity"}
              </button>
            </form>

            <div className="space-y-3">
              {data.tasks.map((task) => (
                <div
                  key={task.id}
                  className="bg-white p-4 rounded-xl border border-stone-200 shadow-sm space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="inline-block text-[11px] font-semibold bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full">
                        {task.month}
                      </span>
                      <h3 className="font-bold text-sm mt-1">{task.title}</h3>
                      {task.notes && (
                        <p className="text-xs text-stone-500 mt-0.5">{task.notes}</p>
                      )}
                    </div>
                    <button
                      onClick={() => deleteTask(task.id)}
                      className="text-stone-400 hover:text-red-600 p-1 print:hidden"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-2 pt-2 border-t border-stone-100 text-xs">
                    <div>
                      <label className="text-stone-500 block mb-1">
                        {sw ? "Hali" : "Status"}
                      </label>
                      <select
                        value={task.status}
                        onChange={(e) =>
                          updateTask(task.id, { status: e.target.value })
                        }
                        className="w-full border rounded-lg px-2 py-1.5 bg-stone-50"
                      >
                        <option value="Haijaanza">Haijaanza</option>
                        <option value="Inaendelea">Inaendelea</option>
                        <option value="Imekamilika">Imekamilika</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-stone-500 block mb-1">
                        {sw ? "Bajeti" : "Budget"}
                      </label>
                      <div className="py-1.5 font-semibold">
                        {formatTZS(task.budget)}
                      </div>
                    </div>
                    <div>
                      <label className="text-stone-500 block mb-1">
                        {sw ? "Gharama Halisi (TZS)" : "Actual Cost (TZS)"}
                      </label>
                      <input
                        type="number"
                        value={task.actualCost || ""}
                        onChange={(e) =>
                          updateTask(task.id, {
                            actualCost: Number(e.target.value) || 0,
                          })
                        }
                        placeholder="0"
                        className="w-full border rounded-lg px-2 py-1.5"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 3. WEATHER & ADVISORIES */}
        {activeTab === "weather" && (
          <div className="space-y-4">
            <div className="bg-white p-4 rounded-xl border border-stone-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div>
                <h2 className="font-bold text-sm">{data.farm.locationName}</h2>
                <p className="text-xs text-stone-500">
                  Lat: {data.farm.lat.toFixed(2)}, Lon: {data.farm.lon.toFixed(2)}
                </p>
              </div>
              <button
                onClick={() => fetchWeather(data.farm.lat, data.farm.lon)}
                disabled={weatherLoading}
                className="flex items-center justify-center gap-2 bg-emerald-800 text-white px-4 py-2 rounded-lg text-xs font-medium"
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 ${weatherLoading ? "animate-spin" : ""}`}
                />
                {sw ? "Sasisha Hewa" : "Refresh"}
              </button>
            </div>

            {weatherError && (
              <div className="bg-red-50 border border-red-200 text-red-800 p-4 rounded-xl text-xs">
                {weatherError}
              </div>
            )}

            {weather?.current && (
              <>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  <div className="bg-white p-4 rounded-xl border border-stone-200 text-center">
                    <Thermometer className="w-5 h-5 mx-auto text-orange-500 mb-1" />
                    <p className="text-xs text-stone-500">{sw ? "Joto" : "Temp"}</p>
                    <p className="text-lg font-bold">
                      {weather.current.temperature_2m}°C
                    </p>
                  </div>
                  <div className="bg-white p-4 rounded-xl border border-stone-200 text-center">
                    <Droplets className="w-5 h-5 mx-auto text-blue-500 mb-1" />
                    <p className="text-xs text-stone-500">
                      {sw ? "Unyevunyevu" : "Humidity"}
                    </p>
                    <p className="text-lg font-bold">
                      {weather.current.relative_humidity_2m}%
                    </p>
                  </div>
                  <div className="bg-white p-4 rounded-xl border border-stone-200 text-center">
                    <Wind className="w-5 h-5 mx-auto text-teal-600 mb-1" />
                    <p className="text-xs text-stone-500">{sw ? "Upepo" : "Wind"}</p>
                    <p className="text-lg font-bold">
                      {weather.current.wind_speed_10m} km/h
                    </p>
                  </div>
                  <div className="bg-white p-4 rounded-xl border border-stone-200 text-center">
                    <CloudSun className="w-5 h-5 mx-auto text-amber-500 mb-1" />
                    <p className="text-xs text-stone-500">{sw ? "Mvua" : "Rain"}</p>
                    <p className="text-lg font-bold">
                      {weather.current.precipitation} mm
                    </p>
                  </div>
                </div>

                {advisory && (
                  <div
                    className={`p-4 rounded-xl border ${
                      advisory.level === "red"
                        ? "bg-red-50 border-red-200 text-red-900"
                        : advisory.level === "yellow"
                        ? "bg-amber-50 border-amber-200 text-amber-900"
                        : "bg-emerald-50 border-emerald-200 text-emerald-900"
                    }`}
                  >
                    <h3 className="font-bold text-sm">{advisory.title}</h3>
                    <p className="text-xs mt-1">{advisory.text}</p>
                  </div>
                )}

                <div className="bg-white p-4 rounded-xl border border-stone-200 shadow-sm">
                  <h3 className="font-bold text-sm mb-3">
                    {sw ? "Utabiri wa Siku 5" : "5-Day Forecast"}
                  </h3>
                  <div className="space-y-2">
                    {weather.daily?.time?.map((day, idx) => (
                      <div
                        key={day}
                        className="flex items-center justify-between text-xs py-2 border-b last:border-0"
                      >
                        <span className="font-medium">{day}</span>
                        <span>
                          {weather.daily.temperature_2m_min[idx]}° –{" "}
                          {weather.daily.temperature_2m_max[idx]}°C
                        </span>
                        <span className="text-blue-700 font-medium">
                          {weather.daily.precipitation_sum[idx]} mm
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>
        )}

        {/* 4. GROWTH & SMART DAILY LOG */}
        {activeTab === "logs" && (
          <div className="space-y-4">
            <form
              onSubmit={handleAddLog}
              className="bg-white p-4 rounded-xl border border-stone-200 shadow-sm space-y-3"
            >
              <h2 className="font-bold text-sm">
                {sw ? "Smart Daily Log (Ukuaji & Afya)" : "Smart Daily Log"}
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <input
                  type="date"
                  value={newLog.date}
                  onChange={(e) => setNewLog({ ...newLog, date: e.target.value })}
                  className="border rounded-lg px-3 py-2 text-sm"
                />
                <select
                  value={newLog.stage}
                  onChange={(e) => setNewLog({ ...newLog, stage: e.target.value })}
                  className="border rounded-lg px-3 py-2 text-sm"
                >
                  <option>Ukuaji wa Majani</option>
                  <option>Kuchanua Maua</option>
                  <option>Matunda Machanga</option>
                  <option>Ukomavu & Kuvuna</option>
                </select>
                <select
                  value={newLog.health}
                  onChange={(e) => setNewLog({ ...newLog, health: e.target.value })}
                  className="border rounded-lg px-3 py-2 text-sm"
                >
                  <option>Nzuri</option>
                  <option>Wastani (Inahitaji Ukaguzi)</option>
                  <option>Hatari (Wadudu/Ugonjwa)</option>
                </select>
              </div>
              <textarea
                rows={2}
                placeholder={
                  sw
                    ? "Andika ulichokiona shambani leo..."
                    : "Record field observations..."
                }
                value={newLog.note}
                onChange={(e) => setNewLog({ ...newLog, note: e.target.value })}
                className="w-full border rounded-lg px-3 py-2 text-sm"
                required
              />
              <button
                type="submit"
                className="bg-emerald-800 text-white px-4 py-2 rounded-lg text-sm font-medium"
              >
                {sw ? "Hifadhi Ripoti" : "Save Log"}
              </button>
            </form>

            <div className="space-y-2">
              {data.logs.length === 0 ? (
                <p className="text-center text-xs text-stone-500 py-6">
                  {sw
                    ? "Bado hakuna ripoti za ukuaji."
                    : "No growth logs yet."}
                </p>
              ) : (
                data.logs.map((log) => (
                  <div
                    key={log.id}
                    className="bg-white p-3.5 rounded-xl border border-stone-200 shadow-sm text-xs space-y-1"
                  >
                    <div className="flex justify-between font-semibold">
                      <span>{log.date} • {log.stage}</span>
                      <span
                        className={
                          log.health.startsWith("Nzuri")
                            ? "text-emerald-700"
                            : "text-amber-700"
                        }
                      >
                        {log.health}
                      </span>
                    </div>
                    <p className="text-stone-600">{log.note}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* 5. FINANCE & SALES */}
        {activeTab === "finance" && (
          <div className="space-y-4">
            <form
              onSubmit={handleAddTx}
              className="bg-white p-4 rounded-xl border border-stone-200 shadow-sm space-y-3 print:hidden"
            >
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setNewTx({ ...newTx, type: "expense" })}
                  className={`flex-1 py-2 rounded-lg text-xs font-semibold ${
                    newTx.type === "expense"
                      ? "bg-red-700 text-white"
                      : "bg-stone-100 text-stone-700"
                  }`}
                >
                  {sw ? "Rekodi Matumizi" : "Add Expense"}
                </button>
                <button
                  type="button"
                  onClick={() => setNewTx({ ...newTx, type: "sale" })}
                  className={`flex-1 py-2 rounded-lg text-xs font-semibold ${
                    newTx.type === "sale"
                      ? "bg-emerald-800 text-white"
                      : "bg-stone-100 text-stone-700"
                  }`}
                >
                  {sw ? "Rekodi Mauzo" : "Add Sale"}
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <input
                  type="date"
                  value={newTx.date}
                  onChange={(e) => setNewTx({ ...newTx, date: e.target.value })}
                  className="border rounded-lg px-3 py-2 text-sm"
                />
                {newTx.type === "expense" ? (
                  <>
                    <select
                      value={newTx.category}
                      onChange={(e) =>
                        setNewTx({ ...newTx, category: e.target.value })
                      }
                      className="border rounded-lg px-3 py-2 text-sm"
                    >
                      <option>Vibaru / Wafanyakazi</option>
                      <option>Dawa & Pembejeo</option>
                      <option>Magunia & Vifungashio</option>
                      <option>Usafiri & Mafuta</option>
                      <option>Mengineyo</option>
                    </select>
                    <input
                      type="number"
                      placeholder={sw ? "Kiasi (TZS)" : "Amount (TZS)"}
                      value={newTx.amount}
                      onChange={(e) =>
                        setNewTx({ ...newTx, amount: e.target.value })
                      }
                      className="border rounded-lg px-3 py-2 text-sm"
                      required
                    />
                  </>
                ) : (
                  <>
                    <input
                      type="number"
                      placeholder={sw ? "Kilo (kg)" : "Weight (kg)"}
                      value={newTx.kg}
                      onChange={(e) =>
                        setNewTx({ ...newTx, kg: e.target.value })
                      }
                      className="border rounded-lg px-3 py-2 text-sm"
                      required
                    />
                    <input
                      type="number"
                      placeholder={sw ? "Bei kwa kg (TZS)" : "Price/kg (TZS)"}
                      value={newTx.pricePerKg}
                      onChange={(e) =>
                        setNewTx({ ...newTx, pricePerKg: e.target.value })
                      }
                      className="border rounded-lg px-3 py-2 text-sm"
                      required
                    />
                  </>
                )}
              </div>
              <input
                type="text"
                placeholder={sw ? "Maelezo mafupi..." : "Short description..."}
                value={newTx.description}
                onChange={(e) =>
                  setNewTx({ ...newTx, description: e.target.value })
                }
                className="w-full border rounded-lg px-3 py-2 text-sm"
              />
              <button
                type="submit"
                className="bg-emerald-800 text-white px-4 py-2 rounded-lg text-sm font-medium"
              >
                {sw ? "Hifadhi Kwenye Leja" : "Save Entry"}
              </button>
            </form>

            <div className="bg-white rounded-xl border border-stone-200 overflow-hidden shadow-sm">
              <div className="p-3 bg-stone-100 border-b text-xs font-bold flex justify-between">
                <span>{sw ? "Kumbukumbu za Fedha" : "Financial Ledger"}</span>
                <span>
                  {sw ? "Jumla kg:" : "Total kg:"} {finance.totalKg} kg
                </span>
              </div>
              <div className="divide-y">
                {data.transactions.length === 0 ? (
                  <p className="text-center text-xs text-stone-500 py-6">
                    {sw
                      ? "Hakuna miamala bado."
                      : "No transactions recorded yet."}
                  </p>
                ) : (
                  data.transactions.map((tx) => (
                    <div
                      key={tx.id}
                      className="p-3 flex items-center justify-between text-xs"
                    >
                      <div>
                        <p className="font-semibold">
                          {tx.type === "sale"
                            ? `Mauzo: ${tx.kg} kg × ${formatTZS(tx.pricePerKg)}`
                            : tx.category}
                        </p>
                        <p className="text-stone-500">
                          {tx.date} {tx.description ? `• ${tx.description}` : ""}
                        </p>
                      </div>
                      <span
                        className={`font-bold ${
                          tx.type === "sale"
                            ? "text-emerald-700"
                            : "text-red-700"
                        }`}
                      >
                        {tx.type === "sale" ? "+" : "-"}
                        {formatTZS(tx.amount)}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

        {/* 6. FARM PROFILE */}
        {activeTab === "farm" && (
          <div className="bg-white p-4 rounded-xl border border-stone-200 shadow-sm space-y-3">
            <h2 className="font-bold text-sm">
              {sw ? "Taarifa za Shamba" : "Farm Profile"}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
              <div>
                <label className="text-xs text-stone-500 block mb-1">
                  {sw ? "Jina la Shamba" : "Farm Name"}
                </label>
                <input
                  type="text"
                  value={data.farm.name}
                  onChange={(e) =>
                    setData((prev) => ({
                      ...prev,
                      farm: { ...prev.farm, name: e.target.value },
                    }))
                  }
                  className="w-full border rounded-lg px-3 py-2"
                />
              </div>
              <div>
                <label className="text-xs text-stone-500 block mb-1">
                  {sw ? "Eneo (kwa ajili ya Hali ya Hewa)" : "Location"}
                </label>
                <select
                  value={data.farm.locationName}
                  onChange={(e) => handleLocationChange(e.target.value)}
                  className="w-full border rounded-lg px-3 py-2"
                >
                  {LOCATIONS.map((loc) => (
                    <option key={loc.name} value={loc.name}>
                      {loc.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs text-stone-500 block mb-1">
                  {sw ? "Ukubwa (Ekari)" : "Size (Acres)"}
                </label>
                <input
                  type="number"
                  value={data.farm.acres}
                  onChange={(e) =>
                    setData((prev) => ({
                      ...prev,
                      farm: { ...prev.farm, acres: Number(e.target.value) },
                    }))
                  }
                  className="w-full border rounded-lg px-3 py-2"
                />
              </div>
              <div>
                <label className="text-xs text-stone-500 block mb-1">
                  {sw ? "Idadi ya Mikorosho" : "Number of Trees"}
                </label>
                <input
                  type="number"
                  value={data.farm.trees}
                  onChange={(e) =>
                    setData((prev) => ({
                      ...prev,
                      farm: { ...prev.farm, trees: Number(e.target.value) },
                    }))
                  }
                  className="w-full border rounded-lg px-3 py-2"
                />
              </div>
              <div>
                <label className="text-xs text-stone-500 block mb-1">
                  {sw ? "Aina ya Mbegu/Miche" : "Variety"}
                </label>
                <input
                  type="text"
                  value={data.farm.variety}
                  onChange={(e) =>
                    setData((prev) => ({
                      ...prev,
                      farm: { ...prev.farm, variety: e.target.value },
                    }))
                  }
                  className="w-full border rounded-lg px-3 py-2"
                />
              </div>
              <div>
                <label className="text-xs text-stone-500 block mb-1">
                  {sw ? "Umri wa Miti" : "Tree Age"}
                </label>
                <input
                  type="text"
                  value={data.farm.treeAge}
                  onChange={(e) =>
                    setData((prev) => ({
                      ...prev,
                      farm: { ...prev.farm, treeAge: e.target.value },
                    }))
                  }
                  className="w-full border rounded-lg px-3 py-2"
                />
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Mobile Bottom Navigation */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-stone-200 flex justify-around py-1.5 z-30 print:hidden">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center gap-0.5 px-2 py-1 text-[10px] font-medium ${
                active ? "text-emerald-800" : "text-stone-400"
              }`}
            >
              <Icon className="w-5 h-5" />
              {item.label}
            </button>
          );
        })}
      </nav>
    </div>
  );
}
