import React, { useState, useEffect } from "react";
import { motion } from "motion/react";
import { Droplet, Thermometer, CloudRain, ShieldCheck, Info, Sparkles, Scale } from "lucide-react";
import { GEOGRAPHY_DATA } from "../data/geography";
import { getTranslation } from "../utils/translations";

interface IrrigationPredictorProps {
  isOfflineMode: boolean;
  addNotification: (title: string, msg: string, severity: "info" | "warning" | "alert") => void;
  userState: string;
  userCity: string;
  userCrop: string;
  userLang?: string;
  mandiPrice?: string;
}

export default function IrrigationPredictor({
  isOfflineMode,
  addNotification,
  userState,
  userCity,
  userCrop,
  userLang = "English",
  mandiPrice
}: IrrigationPredictorProps) {
  const [crop, setCrop] = useState<string>(userCrop);
  const [moisture, setMoisture] = useState<number>(35);
  const [temp, setTemp] = useState<number>(32);
  const [rainChance, setRainChance] = useState<number>(10);

  const [prediction, setPrediction] = useState<{
    status: string;
    waterVolume: number; // Liters per square meter
    urgency: "Immediate" | "Moderate" | "None" | "Monitor";
    severityClass: string;
    narrative: string;
    efficiencyTip: string;
  }>({
    status: "Irrigate Tomorrow",
    waterVolume: 15,
    urgency: "Moderate",
    severityClass: "text-amber-600 bg-amber-50 border-amber-200",
    narrative: "",
    efficiencyTip: ""
  });

  const cityData = GEOGRAPHY_DATA[userState as keyof typeof GEOGRAPHY_DATA]?.cities[userCity];
  const lat = cityData?.lat ?? 18.5204;
  const lon = cityData?.lon ?? 73.8567;

  // Initialize sliders with real-time weather coordinates on location/crop shifts
  useEffect(() => {
    setCrop(userCrop);

    let defaultTemp = cityData?.weather === "Hot" ? 38 : cityData?.weather === "Extreme" ? 42 : cityData?.weather === "Warm" ? 34 : 29;
    let defaultRain = cityData?.weather === "Moderate" ? 65 : 15;
    let defaultMoisture = cityData?.weather === "Humid" ? 65 : 35;

    const fetchLiveStats = async () => {
      if (!isOfflineMode) {
        try {
          const res = await fetch(
            `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m&hourly=precipitation_probability,soil_moisture_0_to_7cm&timezone=auto`
          );
          if (res.ok) {
            const data = await res.json();
            if (data.current) {
              defaultTemp = Math.round(data.current.temperature_2m);
            }
            if (data.hourly?.precipitation_probability?.length > 0) {
              defaultRain = Math.round(data.hourly.precipitation_probability[0]);
            }
            if (data.hourly?.soil_moisture_0_to_7cm?.length > 0) {
              defaultMoisture = Math.round(data.hourly.soil_moisture_0_to_7cm[0] * 100);
            }
          }
        } catch (e) {
          console.warn("Irrigation Predictor live fetch failed, using presets:", e);
        }
      }
      setTemp(defaultTemp);
      setRainChance(defaultRain);
      setMoisture(defaultMoisture);
    };

    fetchLiveStats();
  }, [userState, userCity, userCrop, isOfflineMode, lat, lon]);

  // Recalculate recommendation on slider shifts
  useEffect(() => {
    calculateIrrigation();
  }, [crop, moisture, temp, rainChance]);

  const calculateIrrigation = () => {
    let waterVolume = 0;
    let urgency: "Immediate" | "Moderate" | "None" | "Monitor" = "None";
    let status = "";
    let severityClass = "";
    let narrative = "";
    let efficiencyTip = "";

    const cropWaterFactors: Record<string, number> = {
      Rice: 25,
      Tomato: 15,
      Wheat: 12,
      Cotton: 18,
      Sugarcane: 28,
      Maize: 14,
      Oranges: 20,
      Grapes: 16,
      Potato: 13,
      Groundnut: 15,
      Soybean: 12,
      Mustard: 10,
      Gram: 9
    };

    const baseNeed = cropWaterFactors[crop] || 15;

    if (rainChance > 70) {
      urgency = "None";
      status = "Do NOT Irrigate";
      waterVolume = 0;
      severityClass = "text-emerald-700 bg-emerald-50 border-emerald-100";
      narrative = `Heavy rainfall of ${rainChance}% is forecast. Nature will provide adequate moisture; keep irrigation systems powered off to save fuel and water resources.`;
      efficiencyTip = "Collect runoff rain in farm ponds for future reserve use.";
    } else if (moisture < 25) {
      urgency = "Immediate";
      status = "Irrigate Immediately";

      const tempFactor = temp > 35 ? 1.25 : temp > 28 ? 1.1 : 0.9;
      const rainFactor = (100 - rainChance) / 100;
      waterVolume = Math.round(baseNeed * 1.4 * tempFactor * rainFactor);

      severityClass = "text-red-700 bg-red-50 border-red-100";
      narrative = `Soil moisture is extremely low (${moisture}%). Temperature is warm (${temp}°C). Growing ${crop} requires immediate root saturation to avoid permanent crop wilting or yield drop.`;
      efficiencyTip = `Use drip irrigation focused solely on root zones to avoid high evaporative water loss at ${temp}°C.`;
    } else if (moisture >= 25 && moisture < 50) {
      urgency = "Moderate";
      status = "Irrigate Tomorrow Morning";

      const tempFactor = temp > 35 ? 1.15 : 1.0;
      const rainFactor = (100 - rainChance) / 100;
      waterVolume = Math.round(baseNeed * 0.9 * tempFactor * rainFactor);

      severityClass = "text-amber-700 bg-amber-50 border-amber-100";
      narrative = `Soil moisture is moderate (${moisture}%). Standard transpiration levels are moderate. Apply light watering to maintain steady cellular turgor.`;
      efficiencyTip = "Watering in the early hours of dawn reduces evaporation rates by up to 35%.";
    } else {
      urgency = "Monitor";
      status = "No Irrigation Required";
      waterVolume = 0;
      severityClass = "text-blue-700 bg-blue-50 border-blue-100";
      narrative = `Soil moisture is at a healthy ${moisture}%. Soil structure is holding optimal retention for ${crop}. Keep monitoring sensors.`;
      efficiencyTip = "Applying mulch on soil surface retains this moisture 3 times longer.";
    }

    setPrediction({
      status,
      waterVolume,
      urgency,
      severityClass,
      narrative,
      efficiencyTip
    });
  };

  const handleApplyWater = () => {
    addNotification(
      "Smart Irrigation Command",
      `Scheduled drip irrigation of ${prediction.waterVolume} Liters/m² for the crop fields.`,
      "info"
    );
  };

  return (
    <div id="irrigation-predictor-card" className="bg-white dark:bg-slate-900 rounded-3xl p-6 shadow-sm border border-slate-200 dark:border-slate-700/80 h-full flex flex-col justify-between">
      <div>
        {/* Title Section */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className="bg-emerald-50 text-emerald-600 p-2 rounded-xl">
              <Droplet className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-display font-semibold text-lg text-slate-800 dark:text-slate-100 leading-tight">
                {getTranslation(userLang, "irrigationPredictor")}
              </h3>
              <p className="text-xs text-slate-400 font-medium">
                {getTranslation(userLang, "smartIrrigation")}
              </p>
            </div>
          </div>
          <span className="text-[10px] bg-emerald-50 text-emerald-700 font-bold px-2.5 py-1 rounded-full uppercase tracking-wider">
            {getTranslation(userLang, "waterSaver")}
          </span>
        </div>

        {/* Target Crop Indicator */}
        <div className="mb-4 bg-slate-50 dark:bg-slate-800 p-3 rounded-2xl border border-slate-100 dark:border-slate-800">
          <label className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block mb-1">
            {getTranslation(userLang, "targetCrop")}
          </label>
          <div className="flex items-center justify-between bg-white dark:bg-slate-900 px-3 py-2 rounded-xl border border-slate-100 dark:border-slate-800">
            <div>
              <span className="text-xs font-bold text-slate-700 dark:text-slate-200">{crop}</span>
              {mandiPrice && (
                <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded ml-2">
                  Forecast: {mandiPrice}/Qtl
                </span>
              )}
            </div>
            <span className="text-[10px] bg-emerald-50 text-emerald-700 font-mono font-bold px-2 py-0.5 rounded-md">
              ACTIVE
            </span>
          </div>
        </div>

        {/* Sliders Area */}
        <div className="space-y-4">
          {/* Soil Moisture Slider */}
          <div>
            <div className="flex justify-between items-center mb-1">
              <span className="text-xs text-slate-600 dark:text-slate-300 font-bold flex items-center gap-1.5">
                <Droplet className="w-4 h-4 text-blue-500" /> {getTranslation(userLang, "currentMoisture")}
              </span>
              <span className="text-xs font-mono font-bold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-md">
                {moisture}%
              </span>
            </div>
            <input
              type="range"
              id="slider-moisture"
              min="5"
              max="95"
              value={moisture}
              onChange={(e) => setMoisture(parseInt(e.target.value))}
              className="w-full accent-blue-600 h-2 bg-slate-100 dark:bg-slate-800 rounded-lg cursor-pointer"
            />
            <div className="flex justify-between text-[9px] text-slate-400 font-semibold px-0.5">
              <span>{getTranslation(userLang, "dryWilting")}</span>
              <span>{getTranslation(userLang, "optimal")}</span>
              <span>{getTranslation(userLang, "saturated")}</span>
            </div>
          </div>

          {/* Temperature Slider */}
          <div>
            <div className="flex justify-between items-center mb-1">
              <span className="text-xs text-slate-600 dark:text-slate-300 font-bold flex items-center gap-1.5">
                <Thermometer className="w-4 h-4 text-orange-500" /> {getTranslation(userLang, "airTemp")}
              </span>
              <span className="text-xs font-mono font-bold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-md">
                {temp}°C
              </span>
            </div>
            <input
              type="range"
              id="slider-temp"
              min="10"
              max="50"
              value={temp}
              onChange={(e) => setTemp(parseInt(e.target.value))}
              className="w-full accent-orange-500 h-2 bg-slate-100 dark:bg-slate-800 rounded-lg cursor-pointer"
            />
          </div>

          {/* Rain Forecast Slider */}
          <div>
            <div className="flex justify-between items-center mb-1">
              <span className="text-xs text-slate-600 dark:text-slate-300 font-bold flex items-center gap-1.5">
                <CloudRain className="w-4 h-4 text-sky-500" /> {getTranslation(userLang, "rainProbability")}
              </span>
              <span className="text-xs font-mono font-bold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-md">
                {rainChance}%
              </span>
            </div>
            <input
              type="range"
              id="slider-rain"
              min="0"
              max="100"
              value={rainChance}
              onChange={(e) => setRainChance(parseInt(e.target.value))}
              className="w-full accent-sky-500 h-2 bg-slate-100 dark:bg-slate-800 rounded-lg cursor-pointer"
            />
          </div>
        </div>
      </div>

      {/* Results panel */}
      <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800">
        <div className={`p-4 rounded-2xl border ${prediction.severityClass} mb-3`}>
          <div className="flex justify-between items-center mb-2">
            <div>
              <span className="text-[9px] font-mono block tracking-wider uppercase opacity-80">
                {getTranslation(userLang, "aiRecommendation")}
              </span>
              <h4 className="text-sm font-bold leading-none">{prediction.status}</h4>
            </div>

            {prediction.waterVolume > 0 ? (
              <div className="text-right">
                <span className="text-[9px] font-mono block tracking-wider uppercase opacity-80">
                  {getTranslation(userLang, "volumeNeeded")}
                </span>
                <span className="text-sm font-extrabold font-mono text-slate-800 dark:text-slate-100">
                  {prediction.waterVolume} L / m²
                </span>
              </div>
            ) : (
              <span className="text-xs bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded-md">
                {getTranslation(userLang, "waterSaved")}
              </span>
            )}
          </div>

          <p className="text-xs leading-relaxed opacity-95 mb-2.5">
            {prediction.narrative}
          </p>

          <div className="bg-white dark:bg-slate-900/60  p-2 rounded-xl text-[11px] text-slate-700 dark:text-slate-200 flex items-start gap-1.5 border border-white/40">
            <Info className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400 shrink-0 mt-0.5" />
            <span>
              <strong>{getTranslation(userLang, "efficiencyTip")}:</strong> {prediction.efficiencyTip}
            </span>
          </div>
        </div>

        {/* Apply Recommended Irrigation Button */}
        {prediction.waterVolume > 0 && (
          <button
            id="apply-irrigation-btn"
            onClick={handleApplyWater}
            className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl transition-all shadow-xs flex items-center justify-center gap-1 cursor-pointer"
          >
            <Droplet className="w-4 h-4 text-blue-100" />
            {getTranslation(userLang, "applyIrrigation")}
          </button>
        )}
      </div>
    </div>
  );
}
