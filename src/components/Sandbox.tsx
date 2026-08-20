import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { TrendingUp, Leaf, RefreshCcw, ShieldCheck, Cpu, ArrowRight, DollarSign, Sparkles, Scale, Info, Check, HelpCircle, X, ShoppingCart, Heart, Star } from "lucide-react";
import { CropPriceForecast, CropRotationPlan } from "../types";
import { getTranslation } from "../utils/translations";

interface SandboxProps {
  isOfflineMode: boolean;
  addNotification: (title: string, msg: string, severity: "info" | "warning" | "alert") => void;
  userState: string;
  userCity: string;
  userCrop: string;
  userLang?: string;
}

export default function Sandbox({
  isOfflineMode,
  addNotification,
  userState,
  userCity,
  userCrop,
  userLang = "English"
}: SandboxProps) {
  const [activeModal, setActiveModal] = useState<"price" | "carbon" | "rotation" | "insurance" | "twin" | "store" | null>(null);

  // --- 1. Price Prediction State ---
  const [priceCrop, setPriceCrop] = useState(userCrop);
  const [priceData, setPriceData] = useState<CropPriceForecast | null>(null);
  const [priceLoading, setPriceLoading] = useState(false);

  useEffect(() => {
    setPriceCrop(userCrop);
  }, [userCrop]);

  const fetchPricePrediction = async () => {
    setPriceLoading(true);
    try {
      const res = await fetch("/api/sandbox/price-prediction", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ crop: priceCrop, state: userState, language: userLang })
      });
      if (!res.ok) throw new Error("HTTP " + res.status);
      const data = await res.json();
      setPriceData(data);
    } catch (err) {
      console.warn("Sandbox fetch failed, using fallback", err);
      setPriceData({
        crop: priceCrop || "Rice",
        currentPrice: "₹3,250",
        projectedTrend: "Upward",
        forecast: [
          { quarter: "Q1", price: 3250, demand: "Medium" },
          { quarter: "Q2", price: 3400, demand: "High" },
          { quarter: "Q3", price: 3650, demand: "High" },
          { quarter: "Q4", price: 3500, demand: "Medium" }
        ],
        marketDrivers: ["Regional supply drops", "Minimum Support Price (MSP) upwards revisions"],
        isFallback: true
      });
    } finally {
      setPriceLoading(false);
    }
  };

  // --- 2. Carbon Footprint State ---
  const [tillage, setTillage] = useState<"deep" | "conservation">("conservation");
  const [fertilizer, setFertilizer] = useState<"chemical" | "organic">("organic");
  const [pumpType, setPumpType] = useState<"diesel" | "solar">("solar");

  const calculateCarbonSavings = () => {
    let baseEmission = 1200; // kg CO2 per hectare per season
    let savings = 0;

    if (tillage === "conservation") savings += 350;
    if (fertilizer === "organic") savings += 420;
    if (pumpType === "solar") savings += 280;

    const remaining = baseEmission - savings;
    const pct = Math.round((savings / baseEmission) * 100);

    return {
      emitted: remaining,
      saved: savings,
      pctSaved: pct,
      grade: pct > 70 ? "Grade A++ Net Carbon Saver" : pct > 45 ? "Grade B Sustainable Farm" : "Grade C Standard Farm"
    };
  };

  const carbonStats = calculateCarbonSavings();

  // --- 3. Crop Rotation State ---
  const [rotationCrop, setRotationCrop] = useState(userCrop);
  const [rotationPlan, setRotationPlan] = useState<CropRotationPlan | null>(null);
  const [rotationLoading, setRotationLoading] = useState(false);

  useEffect(() => {
    setRotationCrop(userCrop);
  }, [userCrop]);

  const fetchRotationPlan = async () => {
    setRotationLoading(true);
    try {
      const res = await fetch("/api/sandbox/rotation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ currentCrop: rotationCrop, soilType: "Deep Black Clay", language: userLang })
      });
      if (!res.ok) throw new Error("HTTP " + res.status);
      const data = await res.json();
      setRotationPlan(data);
    } catch (err) {
      console.warn("Sandbox rotation fetch failed", err);
      setRotationPlan({
        currentCrop: rotationCrop || "Rice",
        rotationList: [
          { season: "Kharif Cycle", crop: "Legumes / Pulses", purpose: "Enhance soil nitrogen fixed node structures", expectedYieldGain: "+12%" },
          { season: "Rabi Cycle", crop: "Mustard / Gram", purpose: "Repel weed pathogens", expectedYieldGain: "+15%" },
          { season: "Zaid Cycle", crop: "Cover Grasses", purpose: "Rebuild humic elements and prevent runoffs", expectedYieldGain: "+8%" }
        ],
        soilBenefits: "Rebuilds overall microorganic structure and decreases weed count.",
        isFallback: true
      });
    } finally {
      setRotationLoading(false);
    }
  };

  // --- 4. Government Scheme & Subsidy Matcher State (Moved to SchemeMatcher.tsx) ---

  // --- 5. Digital Twin Farm Simulation State ---
  const [twinCrop, setTwinCrop] = useState(userCrop);
  const [actionsLogged, setActionsLogged] = useState<string[]>([]);
  const [twinMetrics, setTwinMetrics] = useState({
    yieldPotential: 65, // %
    microbeCount: 45, // Index
    pestResistance: 50 // %
  });

  useEffect(() => {
    setTwinCrop(userCrop);
  }, [userCrop]);

  const triggerTwinAction = (action: "water" | "organic" | "npk" | "mulch") => {
    let yieldAdd = 0;
    let microbeAdd = 0;
    let pestAdd = 0;
    let desc = "";

    switch (action) {
      case "water":
        yieldAdd = 8;
        microbeAdd = 4;
        desc = "Watered fields optimally via solar drip system.";
        break;
      case "organic":
        yieldAdd = 12;
        microbeAdd = 20;
        pestAdd = 15;
        desc = "Sprayed organic neem biopesticide & organic compost.";
        break;
      case "npk":
        yieldAdd = 18;
        microbeAdd = -15; // chemical reduces microbe count
        pestAdd = -5;
        desc = "Applied chemical NPK fertilizer (yield spikes, soil microbe decreases).";
        break;
      case "mulch":
        yieldAdd = 5;
        microbeAdd = 12;
        desc = "Inlaid organic dry straw mulch (stabilized ground temp & moisture).";
        break;
    }

    setTwinMetrics({
      yieldPotential: Math.min(100, Math.max(10, twinMetrics.yieldPotential + yieldAdd)),
      microbeCount: Math.min(100, Math.max(5, twinMetrics.microbeCount + microbeAdd)),
      pestResistance: Math.min(100, Math.max(10, twinMetrics.pestResistance + pestAdd))
    });

    setActionsLogged(prev => [desc, ...prev].slice(0, 4));
    addNotification("Digital Twin Farm", desc, "info");
  };

  const tiles = [
    {
      id: "store" as const,
      title: "Agri Marketplace",
      desc: "Buy quality seeds, plants, and fertilizers directly from verified sellers.",
      tag: "Store",
      icon: ShoppingCart,
      colorClass: "from-fuchsia-50 to-pink-50 text-fuchsia-600 border-fuchsia-100",
      btnClass: "bg-fuchsia-600 hover:bg-fuchsia-700"
    },
    {
      id: "price" as const,
      title: getTranslation(userLang, "mandiForecast"),
      desc: "Econometric forecasting of mandi commodity rates across Indian markets.",
      tag: "AI Mandi Forecasts",
      icon: TrendingUp,
      colorClass: "from-amber-50 to-orange-50 text-amber-600 border-amber-100",
      btnClass: "bg-amber-600 hover:bg-amber-700"
    },
    {
      id: "rotation" as const,
      title: getTranslation(userLang, "rotationPlanner"),
      desc: "Scientific legume & cereal sequencing to rebuild nitrogen naturally.",
      tag: "Legume Cycles",
      icon: RefreshCcw,
      colorClass: "from-teal-50 to-cyan-50 text-teal-600 border-teal-100",
      btnClass: "bg-teal-600 hover:bg-teal-700"
    }
  ];

  return (
    <div id="advanced-sandbox-card" className="bg-white dark:bg-slate-900 rounded-3xl p-6 shadow-sm border border-slate-200 dark:border-slate-700/80">
      {/* Sandbox Header */}
      <div className="mb-6 border-b border-slate-100 dark:border-slate-800 pb-4">
        <h3 className="font-display font-extrabold text-lg tracking-tight text-emerald-900 flex items-center gap-2">
          <Cpu className="w-5 h-5 text-emerald-600 " /> {getTranslation(userLang, "advancedTools")}
        </h3>
        <p className="text-xs text-slate-400 font-bold uppercase tracking-wider mt-0.5">
          {getTranslation(userLang, "sandboxSub")}
        </p>
      </div>

      {/* Grid of Interactive Tiles */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {tiles.map((tile) => {
          const Icon = tile.icon;
          return (
            <motion.div
              key={tile.id}
              whileHover={{ y: -4, scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setActiveModal(tile.id)}
              className={`p-5 rounded-2xl bg-gradient-to-br border cursor-pointer flex flex-col justify-between h-full transition-all hover:shadow-md ${
                tile.id === "price"
                  ? "from-amber-100 to-orange-100 border-amber-400 ring-2 ring-amber-500 ring-offset-2 shadow-amber-200/50"
                  : `${tile.colorClass}`
              }`}
            >
              <div>
                <div className="bg-white dark:bg-slate-900 p-2.5 rounded-xl inline-block shadow-xs border border-white/40 mb-3 text-current">
                  <Icon className="w-5 h-5" />
                </div>
                <h4 className="font-display font-extrabold text-xs text-slate-800 dark:text-slate-100 leading-tight mb-1.5">{tile.title}</h4>
                <p className="text-[10px] text-slate-500 dark:text-slate-400 font-medium leading-relaxed mb-4">{tile.desc}</p>
              </div>
              <div className="flex items-center justify-between mt-auto">
                <span className="text-[9px] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700/60 px-2 py-0.5 rounded-full text-slate-600 dark:text-slate-300 font-bold tracking-tight">{tile.tag}</span>
                <span className="text-xs font-bold text-slate-400 hover:text-slate-600 dark:text-slate-300 transition-colors">Open →</span>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Modal Dialog Overlay via AnimatePresence */}
      <AnimatePresence>
        {activeModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setActiveModal(null)}
              className="absolute inset-0 bg-slate-950/40 "
            />

            {/* Modal Box */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-white dark:bg-slate-900 rounded-3xl w-full max-w-4xl p-6 md:p-8 shadow-2xl border border-slate-100 dark:border-slate-800 relative max-h-[90vh] overflow-y-auto no-scrollbar"
            >
              {/* Header inside modal */}
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4 mb-6">
                <div className="flex items-center gap-3">
                  <div className="bg-emerald-50 text-emerald-700 p-2.5 rounded-xl border border-emerald-100">
                    {(() => {
                      const ActiveIcon = tiles.find(t => t.id === activeModal)?.icon || Cpu;
                      return <ActiveIcon className="w-5 h-5" />;
                    })()}
                  </div>
                  <div>
                    <h3 className="font-display font-extrabold text-base text-slate-800 dark:text-slate-100 tracking-tight leading-none mb-1">
                      {tiles.find(t => t.id === activeModal)?.title}
                    </h3>
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                      {tiles.find(t => t.id === activeModal)?.tag}
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => setActiveModal(null)}
                  className="bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:text-slate-200 p-2 rounded-full transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Modal Content panels */}
              <div className="mt-2">
                {activeModal === "twin" && (
                  <div className="grid md:grid-cols-2 gap-6">
                    <div>
                      <h4 className="text-xs font-bold text-slate-800 dark:text-slate-100 uppercase tracking-wider mb-2">Interactive Field Simulator ({userCity})</h4>
                      <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mb-4">
                        Test various farming intervention policies on this visual twin. See how chemical fertilizers spike instant yields but reduce soil organic microbe counts compared to biological biopesticides.
                      </p>

                      <div className="space-y-3">
                        <div className="flex justify-between items-center bg-slate-50 dark:bg-slate-800 p-2.5 rounded-xl border border-slate-100 dark:border-slate-800">
                          <span className="text-xs text-slate-600 dark:text-slate-300 font-bold">Crop:</span>
                          <select
                            value={twinCrop}
                            onChange={(e) => setTwinCrop(e.target.value)}
                            className="bg-white dark:bg-slate-900 text-xs border border-slate-200 dark:border-slate-700 rounded-lg px-2 py-1 focus:outline-hidden font-bold"
                          >
                            <option value={userCrop}>{userCrop}</option>
                            <option value="Tomato">Tomato</option>
                            <option value="Rice">Paddy Rice</option>
                            <option value="Cotton">Sujata Cotton</option>
                          </select>
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                          <button
                            id="twin-act-water"
                            onClick={() => triggerTwinAction("water")}
                            className="p-3 bg-blue-50 hover:bg-blue-100 border border-blue-100 text-blue-700 text-xs font-bold rounded-2xl transition-all text-left cursor-pointer"
                          >
                            💧 Drip Irrigation
                          </button>
                          <button
                            id="twin-act-organic"
                            onClick={() => triggerTwinAction("organic")}
                            className="p-3 bg-emerald-50 hover:bg-emerald-100 border border-emerald-100 text-emerald-700 text-xs font-bold rounded-2xl transition-all text-left cursor-pointer"
                          >
                            🌿 Organic Neem Spray
                          </button>
                          <button
                            id="twin-act-npk"
                            onClick={() => triggerTwinAction("npk")}
                            className="p-3 bg-purple-50 hover:bg-purple-100 border border-purple-100 text-purple-700 text-xs font-bold rounded-2xl transition-all text-left cursor-pointer"
                          >
                            🧪 Chemical NPK Top
                          </button>
                          <button
                            id="twin-act-mulch"
                            onClick={() => triggerTwinAction("mulch")}
                            className="p-3 bg-amber-50 hover:bg-amber-100 border border-amber-100 text-amber-700 text-xs font-bold rounded-2xl transition-all text-left cursor-pointer"
                          >
                            🍂 Dry Straw Mulching
                          </button>
                        </div>
                      </div>
                    </div>

                    <div className="bg-slate-50 dark:bg-slate-800 rounded-2xl p-4 border border-slate-100 dark:border-slate-800 flex flex-col justify-between">
                      <div>
                        <span className="text-[10px] text-slate-400 font-mono tracking-wider">TWIN INDICES</span>
                        <h5 className="text-xs font-extrabold text-slate-700 dark:text-slate-200 uppercase mb-3">Health Indicators ({twinCrop})</h5>

                        <div className="space-y-3.5">
                          <div>
                            <div className="flex justify-between text-xs font-semibold mb-1">
                              <span className="text-slate-600 dark:text-slate-300">Harvest Yield Potential</span>
                              <span className="text-slate-800 dark:text-slate-100 font-mono font-bold">{twinMetrics.yieldPotential}%</span>
                            </div>
                            <div className="w-full bg-slate-200 h-2.5 rounded-full overflow-hidden">
                              <motion.div
                                animate={{ width: `${twinMetrics.yieldPotential}%` }}
                                className="bg-emerald-500 h-full rounded-full"
                              />
                            </div>
                          </div>

                          <div>
                            <div className="flex justify-between text-xs font-semibold mb-1">
                              <span className="text-slate-600 dark:text-slate-300">Soil Micro-Biology Health</span>
                              <span className="text-slate-800 dark:text-slate-100 font-mono font-bold">{twinMetrics.microbeCount} pts</span>
                            </div>
                            <div className="w-full bg-slate-200 h-2.5 rounded-full overflow-hidden">
                              <motion.div
                                animate={{ width: `${twinMetrics.microbeCount}%` }}
                                className="bg-blue-500 h-full rounded-full"
                              />
                            </div>
                          </div>

                          <div>
                            <div className="flex justify-between text-xs font-semibold mb-1">
                              <span className="text-slate-600 dark:text-slate-300">Pest & Fungal Resistance</span>
                              <span className="text-slate-800 dark:text-slate-100 font-mono font-bold">{twinMetrics.pestResistance}%</span>
                            </div>
                            <div className="w-full bg-slate-200 h-2.5 rounded-full overflow-hidden">
                              <motion.div
                                animate={{ width: `${twinMetrics.pestResistance}%` }}
                                className="bg-rose-500 h-full rounded-full"
                              />
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="mt-4 pt-3 border-t border-slate-200 dark:border-slate-700">
                        <span className="text-[9px] text-slate-400 font-mono block mb-1">REAL-TIME TWIN LOGS</span>
                        <div className="space-y-1 max-h-[80px] overflow-y-auto no-scrollbar">
                          {actionsLogged.length === 0 ? (
                            <p className="text-[10px] text-slate-400 italic font-medium">No interventions run. Tap buttons left to simulate action.</p>
                          ) : (
                            actionsLogged.map((act, i) => (
                              <p key={i} className="text-[10px] text-slate-600 dark:text-slate-300 font-mono flex items-center gap-1.5">
                                <Check className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" /> {act}
                              </p>
                            ))
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {activeModal === "price" && (
                  <div className="grid md:grid-cols-2 gap-6">
                    <div>
                      <h4 className="text-xs font-bold text-slate-800 dark:text-slate-100 uppercase tracking-wider mb-2">Market Price Trend Analyzer</h4>
                      <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mb-4">
                        Compare historic prices against central Minimum Support Price (MSP) data. Query our econometric AI engine to view projected commodity values for forthcoming quarters.
                      </p>

                      <div className="flex gap-2 mb-4 bg-slate-50 dark:bg-slate-800 p-2 rounded-xl">
                        {[userCrop, "Rice", "Wheat", "Cotton"].filter((v, i, self) => self.indexOf(v) === i).slice(0, 3).map((c) => (
                          <button
                            key={c}
                            id={`price-crop-btn-${c}`}
                            onClick={() => setPriceCrop(c)}
                            className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                              priceCrop === c
                                ? "bg-white dark:bg-slate-900 text-emerald-700 shadow-xs"
                                : "text-slate-600 dark:text-slate-300 hover:text-slate-800 dark:text-slate-100"
                            }`}
                          >
                            {c}
                          </button>
                        ))}
                      </div>

                      <button
                        id="predict-price-btn"
                        onClick={fetchPricePrediction}
                        disabled={priceLoading}
                        className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl transition-all shadow-xs flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <TrendingUp className="w-4 h-4" />
                        {priceLoading ? "Predicting trends..." : "Predict Market Price Trends"}
                      </button>
                    </div>

                    <div className="bg-slate-50 dark:bg-slate-800 rounded-2xl p-4 border border-slate-100 dark:border-slate-800 flex flex-col justify-between">
                      {priceData ? (
                        <div>
                          <div className="flex justify-between items-start mb-3">
                            <div>
                              <span className="text-[9px] text-slate-400 font-mono block">COMMODITY BASE</span>
                              <h5 className="text-sm font-bold text-slate-800 dark:text-slate-100">{priceData.crop} - {userCity} APMC Market</h5>
                            </div>
                            <span className="bg-emerald-50 text-emerald-700 border border-emerald-100 px-2 py-0.5 text-[10px] font-bold rounded-sm">
                              {priceData.currentPrice}
                            </span>
                          </div>

                          <div className="my-2 p-1.5 bg-white dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-800">
                            <span className="text-[9px] text-slate-400 font-mono block mb-1.5">PROJECTED TRENDS ({userState})</span>
                            <div className="flex justify-between items-end h-24 px-4 pt-4 border-b border-l border-slate-200 dark:border-slate-700">
                              {priceData.forecast?.map((item, idx) => {
                                const pctH = Math.round(((item.price - 3000) / 1000) * 100);
                                const cleanHeight = Math.min(85, Math.max(15, pctH));
                                return (
                                  <div key={idx} className="flex flex-col items-center flex-1 group relative">
                                    <span className="absolute -top-6 bg-slate-900 text-white text-[9px] px-1 py-0.5 rounded-sm opacity-0 group-hover:opacity-100 transition-opacity">
                                      ₹{item.price}
                                    </span>
                                    <div
                                      style={{ height: `${cleanHeight}px` }}
                                      className="w-4 bg-emerald-500 rounded-t-sm hover:bg-emerald-600 transition-all cursor-pointer"
                                    />
                                    <span className="text-[10px] font-bold text-slate-700 dark:text-slate-200 mt-1">{item.quarter}</span>
                                  </div>
                                );
                              })}
                            </div>
                          </div>

                          <div className="mt-3">
                            <span className="text-[9px] text-slate-400 font-mono block mb-1">KEY MARKET DRIVERS</span>
                            <ul className="space-y-1">
                              {priceData.marketDrivers?.map((drv, i) => (
                                <li key={i} className="text-[10px] text-slate-600 dark:text-slate-300 flex items-start gap-1">
                                  <span className="text-slate-400 font-bold">•</span>
                                  <span>{drv}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        </div>
                      ) : (
                        <div className="flex flex-col items-center justify-center gap-1.5 py-10 text-center">
                          <DollarSign className="w-10 h-10 text-slate-300 " />
                          <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">Predict market price to see dynamic quarter projections.</p>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {activeModal === "carbon" && (
                  <div className="grid md:grid-cols-2 gap-6">
                    <div>
                      <h4 className="text-xs font-bold text-slate-800 dark:text-slate-100 uppercase tracking-wider mb-2">Sustainable Carbon Calculator</h4>
                      <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mb-4">
                        Input your farming preparation choices to measure the net CO₂ reduction value compared to industrial practices.
                      </p>

                      <div className="space-y-3.5">
                        <div>
                          <label className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1.5 block">Soil Tillage Style</label>
                          <div className="grid grid-cols-2 gap-2">
                            <button
                              id="till-deep"
                              onClick={() => setTillage("deep")}
                              className={`p-2.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                                tillage === "deep"
                                  ? "bg-slate-900 text-white border-slate-900"
                                  : "bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:bg-slate-800"
                              }`}
                            >
                              Deep Tillage (Standard)
                            </button>
                            <button
                              id="till-conservation"
                              onClick={() => setTillage("conservation")}
                              className={`p-2.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                                tillage === "conservation"
                                  ? "bg-slate-900 text-white border-slate-900"
                                  : "bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:bg-slate-800"
                              }`}
                            >
                              Zero-Till Conservation (Eco)
                            </button>
                          </div>
                        </div>

                        <div>
                          <label className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1.5 block">Fertilizer Inputs</label>
                          <div className="grid grid-cols-2 gap-2">
                            <button
                              id="fert-chemical"
                              onClick={() => setFertilizer("chemical")}
                              className={`p-2.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                                fertilizer === "chemical"
                                  ? "bg-slate-900 text-white border-slate-900"
                                  : "bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:bg-slate-800"
                              }`}
                            >
                              Chemical NPK Urea
                            </button>
                            <button
                              id="fert-organic"
                              onClick={() => setFertilizer("organic")}
                              className={`p-2.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                                fertilizer === "organic"
                                  ? "bg-slate-900 text-white border-slate-900"
                                  : "bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:bg-slate-800"
                              }`}
                            >
                              Organic Bio-Compost
                            </button>
                          </div>
                        </div>

                        <div>
                          <label className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1.5 block">Irrigation Pump Energy Source</label>
                          <div className="grid grid-cols-2 gap-2">
                            <button
                              id="pump-diesel"
                              onClick={() => setPumpType("diesel")}
                              className={`p-2.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                                pumpType === "diesel"
                                  ? "bg-slate-900 text-white border-slate-900"
                                  : "bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:bg-slate-800"
                              }`}
                            >
                              Diesel Engine Pump
                            </button>
                            <button
                              id="pump-solar"
                              onClick={() => setPumpType("solar")}
                              className={`p-2.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                                pumpType === "solar"
                                  ? "bg-slate-900 text-white border-slate-900"
                                  : "bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:bg-slate-800"
                              }`}
                            >
                              Solar Powered Drip
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="bg-slate-50 dark:bg-slate-800 rounded-2xl p-5 border border-slate-100 dark:border-slate-800 flex flex-col justify-between">
                      <div>
                        <span className="text-[10px] text-slate-400 font-mono tracking-wider">CARBON REPORT</span>
                        <h5 className="text-xs font-extrabold text-slate-700 dark:text-slate-200 uppercase mb-3">Green Farm Audit ({userCity})</h5>

                        <div className="grid grid-cols-2 gap-3 text-center mb-4">
                          <div className="bg-white dark:bg-slate-900 p-3 rounded-xl border border-slate-100 dark:border-slate-800">
                            <span className="text-[10px] text-slate-400 font-semibold block">CO₂ Saved</span>
                            <span className="text-lg font-extrabold text-emerald-600 font-mono">{carbonStats.saved} kg</span>
                            <span className="text-[9px] text-slate-400 block">per hectare/season</span>
                          </div>
                          <div className="bg-white dark:bg-slate-900 p-3 rounded-xl border border-slate-100 dark:border-slate-800">
                            <span className="text-[10px] text-slate-400 font-semibold block">Footprint Saving</span>
                            <span className="text-lg font-extrabold text-emerald-600 font-mono">{carbonStats.pctSaved}%</span>
                            <span className="text-[9px] text-slate-400 block">overall reduction</span>
                          </div>
                        </div>

                        <div className="bg-emerald-950 text-white p-4 rounded-xl shadow-xs">
                          <span className="text-[9px] text-emerald-300 font-mono uppercase tracking-wider">CERTIFIED SUSTAINABILITY RATING</span>
                          <p className="text-sm font-bold text-emerald-50 leading-tight mb-1">{carbonStats.grade}</p>
                          <p className="text-xs text-slate-300 font-medium">
                            Sustaining this carbon score prevents groundwater leaching and locks carbon nutrients securely inside topsoil humus structures.
                          </p>
                        </div>
                      </div>

                      <div className="mt-3 flex items-start gap-1.5 bg-white dark:bg-slate-900/70 p-2.5 rounded-xl border border-slate-200 dark:border-slate-700">
                        <Info className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                        <span className="text-[11px] text-slate-600 dark:text-slate-300 font-bold">Sustainable practices receive up to ₹1,200/hectare green carbon credits under state schemes.</span>
                      </div>
                    </div>
                  </div>
                )}

                {activeModal === "rotation" && (
                  <div className="grid md:grid-cols-2 gap-6">
                    <div>
                      <h4 className="text-xs font-bold text-slate-800 dark:text-slate-100 uppercase tracking-wider mb-2">Scientific Crop Rotation Plan</h4>
                      <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mb-4">
                        Sowing legumes immediately after cereal crops breaks pest reproduction cycles and binds atmospheric nitrogen directly back into soil matrices naturally.
                      </p>

                      <div className="mb-4 bg-slate-50 dark:bg-slate-800 p-2.5 rounded-xl">
                        <label className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1 block">Current Field Crop</label>
                        <div className="grid grid-cols-3 gap-1 bg-white dark:bg-slate-900 p-1 rounded-lg">
                          {[userCrop, "Rice", "Wheat", "Cotton"].filter((v, i, self) => self.indexOf(v) === i).slice(0, 3).map((c) => (
                            <button
                              key={c}
                              id={`rot-crop-${c}`}
                              onClick={() => setRotationCrop(c)}
                              className={`py-1 rounded-md text-xs font-semibold transition-all cursor-pointer ${
                                rotationCrop === c
                                  ? "bg-slate-900 text-white"
                                  : "text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:bg-slate-800"
                              }`}
                            >
                              {c}
                            </button>
                          ))}
                        </div>
                      </div>

                      <button
                        id="calculate-rotation-btn"
                        onClick={fetchRotationPlan}
                        disabled={rotationLoading}
                        className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl transition-all shadow-xs flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <RefreshCcw className="w-4 h-4" />
                        {rotationLoading ? "Consulting rotation rules..." : "Generate Scientific Rotation Plan"}
                      </button>
                    </div>

                    <div className="bg-slate-50 dark:bg-slate-800 rounded-2xl p-4 border border-slate-100 dark:border-slate-800 flex flex-col justify-between">
                      {rotationPlan ? (
                        <div className="space-y-3">
                          <div>
                            <span className="text-[9px] text-slate-400 font-mono block">SOIL RESTORATION PATH</span>
                            <h5 className="text-xs font-extrabold text-slate-700 dark:text-slate-200 uppercase">3-Cycle Soil Rebuilding Matrix</h5>
                          </div>

                          <div className="space-y-2 max-h-[190px] overflow-y-auto no-scrollbar">
                            {rotationPlan.rotationList?.map((item, idx) => (
                              <div key={idx} className="bg-white dark:bg-slate-900 p-2.5 rounded-xl border border-slate-100 dark:border-slate-800 flex justify-between items-center">
                                <div className="min-w-0 pr-2">
                                  <span className="text-[9px] text-slate-400 block leading-none mb-0.5">{item.season}</span>
                                  <span className="text-xs font-bold text-slate-800 dark:text-slate-100 block truncate">{item.crop}</span>
                                  <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-tight mt-0.5">{item.purpose}</p>
                                </div>
                                <span className="text-[10px] bg-emerald-50 text-emerald-700 font-bold px-2 py-0.5 rounded-sm shrink-0">
                                  {item.expectedYieldGain} yield
                                </span>
                              </div>
                            ))}
                          </div>

                          <div className="border-t border-slate-200 dark:border-slate-700 pt-2 text-[10px] text-slate-500 dark:text-slate-400 italic">
                            <strong>Benefit Summary:</strong> {rotationPlan.soilBenefits}
                          </div>
                        </div>
                      ) : (
                        <div className="flex flex-col items-center justify-center gap-1.5 py-12 text-center">
                          <RefreshCcw className="w-10 h-10 text-slate-300 " />
                          <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">Generate advisor rotation sequence to rest field nutrients.</p>
                        </div>
                      )}
                    </div>
                  </div>
                )}
                {activeModal === "store" && (
                  <div className="space-y-4">
                    <div>
                      <h4 className="text-xs font-bold text-slate-800 dark:text-slate-100 uppercase tracking-wider mb-1">Agri Marketplace</h4>
                      <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mb-4">
                        Purchase quality farm supplies, verified seeds, and organic fertilizers from trusted sellers.
                      </p>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      {[
                        {
                          id: 1,
                          title: "Premium Wheat Seeds - Drought Resistant (HD 2967)",
                          weight: "5 kg",
                          rating: 4.5,
                          reviews: 120,
                          price: 350,
                          oldPrice: 450,
                          discount: "22% off",
                          sponsored: true,
                          fewLeft: false,
                          assured: true
                        },
                        {
                          id: 2,
                          title: "Organic NPK Fertilizer 19:19:19 Water Soluble",
                          weight: "1 kg",
                          rating: 4.8,
                          reviews: 342,
                          price: 250,
                          oldPrice: 300,
                          discount: "16% off",
                          sponsored: false,
                          fewLeft: true,
                          assured: true
                        },
                        {
                          id: 3,
                          title: "Neem Oil Biopesticide Cold Pressed Extraction",
                          weight: "500 ml",
                          rating: 4.2,
                          reviews: 89,
                          price: 420,
                          oldPrice: 500,
                          discount: "16% off",
                          sponsored: false,
                          fewLeft: false,
                          assured: false
                        },
                        {
                          id: 4,
                          title: "Hybrid Tomato Seeds (Arka Rakshak)",
                          weight: "10 g",
                          rating: 4.6,
                          reviews: 56,
                          price: 180,
                          oldPrice: 220,
                          discount: "18% off",
                          sponsored: true,
                          fewLeft: true,
                          assured: true
                        }
                      ].map((item) => (
                        <div key={item.id} className="group relative flex flex-col cursor-pointer">
                          {/* Image Placeholder area */}
                          <div className="relative w-full aspect-square bg-slate-100 dark:bg-slate-800 rounded-lg mb-3 flex items-center justify-center overflow-hidden">
                            <span className="text-slate-300 text-[10px] font-semibold tracking-wider uppercase">Image Placeholder</span>
                            <button className="absolute top-2 right-2 text-slate-300 hover:text-rose-500 transition-colors z-10">
                              <Heart className="w-5 h-5 fill-current opacity-80" />
                            </button>
                          </div>
                          
                          {/* Details area */}
                          <div className="flex flex-col flex-grow">
                            {item.sponsored && (
                              <span className="text-[10px] text-slate-400 font-medium mb-1 tracking-wide">Sponsored</span>
                            )}
                            <h5 className="text-xs font-semibold text-slate-800 dark:text-slate-100 leading-snug line-clamp-2 mb-1 group-hover:text-emerald-700 transition-colors">
                              {item.title}
                            </h5>
                            <span className="text-[10px] text-slate-500 dark:text-slate-400 font-medium mb-1.5">{item.weight}</span>
                            
                            <div className="flex items-center gap-1.5 mb-2">
                              <div className="flex items-center gap-0.5 bg-emerald-600 text-white px-1.5 py-0.5 rounded text-[10px] font-bold">
                                {item.rating} <Star className="w-2.5 h-2.5 fill-current" />
                              </div>
                              <span className="text-[10px] text-slate-400 font-medium">({item.reviews})</span>
                              {item.assured && (
                                <div className="flex items-center gap-0.5 text-blue-700 ml-1">
                                  <ShieldCheck className="w-3 h-3" />
                                  <span className="text-[9px] font-extrabold italic">Assured</span>
                                </div>
                              )}
                            </div>
                            
                            <div className="mt-auto">
                              <div className="flex items-baseline gap-1.5">
                                <span className="text-sm font-extrabold text-slate-900">₹{item.price}</span>
                                <span className="text-[10px] text-slate-400 line-through">₹{item.oldPrice}</span>
                                <span className="text-[10px] font-bold text-emerald-600">{item.discount}</span>
                              </div>
                              {item.fewLeft && (
                                <span className="text-[9px] text-rose-600 font-bold mt-1 block">Only few left</span>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
