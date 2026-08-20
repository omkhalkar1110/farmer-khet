import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { CloudRain, Sun, Compass, Wind, Sparkles, AlertTriangle, Calendar, Droplet, Sprout, ShieldAlert, Thermometer, MapPin } from "lucide-react";
import { GEOGRAPHY_DATA } from "../data/geography";
import { AdvisoryReport } from "../types";
import { getTranslation } from "../utils/translations";

interface WeatherAdvisoryProps {
  isOfflineMode: boolean;
  addNotification: (title: string, msg: string, severity: "info" | "warning" | "alert") => void;
  userState: string;
  userCity: string;
  userCrop: string;
  userLang?: string;
}

export default function WeatherAdvisory({
  isOfflineMode,
  addNotification,
  userState,
  userCity,
  userCrop,
  userLang = "English"
}: WeatherAdvisoryProps) {
  const [advisory, setAdvisory] = useState<AdvisoryReport | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [currentWeather, setCurrentWeather] = useState<{
    temp: number;
    humidity: number;
    wind: number;
    rain: string;
    soilMoisture: number;
  } | null>(null);

  const cityData = GEOGRAPHY_DATA[userState as keyof typeof GEOGRAPHY_DATA]?.cities[userCity];
  const lat = cityData?.lat ?? 18.5204;
  const lon = cityData?.lon ?? 73.8567;
  const soilType = cityData?.soil ?? "Deep Black Soil";

  useEffect(() => {
    let active = true;
    const loadWeatherAndAdvisory = async () => {
      setLoading(true);
      // Default / fallback preset values based on city classification
      let temp = cityData?.weather === "Hot" ? 38 : cityData?.weather === "Extreme" ? 42 : cityData?.weather === "Warm" ? 34 : 29;
      let humidity = cityData?.weather === "Humid" ? 88 : 55;
      let wind = 12;
      let rainDesc = cityData?.weather === "Moderate" ? "Light Showers" : "Sunny / Dry";
      let soilM = 45;

      if (!isOfflineMode) {
        try {
          const res = await fetch(
            `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&hourly=precipitation_probability,soil_moisture_0_to_7cm&timezone=auto`
          );
          if (res.ok) {
            const data = await res.json();
            if (active && data.current) {
              temp = Math.round(data.current.temperature_2m);
              humidity = Math.round(data.current.relative_humidity_2m);
              wind = Math.round(data.current.wind_speed_10m);

              // WMO Weather codes
              const code = data.current.weather_code;
              if (code === 0) rainDesc = "Clear Sky / Sunny";
              else if (code >= 1 && code <= 3) rainDesc = "Partly Cloudy";
              else if (code === 45 || code === 48) rainDesc = "Foggy Weather";
              else if (code >= 51 && code <= 55) rainDesc = "Light Drizzle";
              else if (code >= 61 && code <= 65) rainDesc = "Rainy / Wet Conditions";
              else if (code >= 80 && code <= 82) rainDesc = "Heavy Rain Showers";
              else if (code >= 95) rainDesc = "Thunderstorm Pre-Alert";
              else rainDesc = "Humid Climate";

              if (data.hourly?.soil_moisture_0_to_7cm?.length > 0) {
                // Open-Meteo returns m3/m3 - convert to approximate %
                soilM = Math.round(data.hourly.soil_moisture_0_to_7cm[0] * 100);
              }
            }
          }
        } catch (e) {
          console.warn("Failed to fetch live Open-Meteo weather data:", e);
        }
      }

      if (active) {
        setCurrentWeather({ temp, humidity, wind, rain: rainDesc, soilMoisture: soilM });

        // Fetch advisory report from server
        try {
          const response = await fetch("/api/advisory", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
            body: JSON.stringify({
              crop: userCrop,
              region: `${soilType} / ${userCity}, ${userState}`,
              temperature: temp,
              humidity: humidity,
              rainForecast: rainDesc,
              windSpeed: wind,
              language: userLang
            })
          });
          if (response.ok) {
            const adviceData = await response.json();
            setAdvisory(adviceData);
          } else {
            throw new Error("Advisory API responded with error status");
          }
        } catch (err) {
          setAdvisory({
            sowingAdvisory: `Ensure proper soil aeration. Since you are growing ${userCrop || "Wheat"}, prepare seedbeds with organic compost. Watch for rain spikes.`,
            irrigationAdvisory: `Maintain dynamic moisture levels. Forecast is '${rainDesc}', so irrigate moderately.`,
            fertilizerAdvisory: `Apply Nitrogen-Phosphorus-Potassium (NPK 19:19:19) top dressing during clear skies. Avoid high winds.`,
            riskWarning: `Keep a lookout for pests in warm, humid conditions.`,
            optimalWindow: `Best sowing/weeding window: In the next 24-36 hours before heavier weather.`,
            isFallback: true
          });
        }
        setLoading(false);
      }
    };

    loadWeatherAndAdvisory();
    return () => {
      active = false;
    };
  }, [userState, userCity, userCrop, isOfflineMode, lat, lon, soilType, userLang]);

  const getWeatherIcon = (rain: string) => {
    const r = rain.toLowerCase();
    if (r.includes("heavy") || r.includes("monsoon") || r.includes("thunderstorm")) {
      return <CloudRain className="w-8 h-8 text-sky-500 " />;
    }
    if (r.includes("shower") || r.includes("light") || r.includes("drizzle") || r.includes("wet")) {
      return <CloudRain className="w-8 h-8 text-blue-400 " />;
    }
    return <Sun className="w-8 h-8 text-amber-500 " style={{ animationDuration: "20s" }} />;
  };

  const weather = currentWeather || {
    temp: 29,
    humidity: 55,
    wind: 12,
    rain: "Sunny / Dry",
    soilMoisture: 45
  };

  return (
    <div id="weather-advisory-card" className="bg-white dark:bg-slate-900 rounded-3xl p-6 shadow-sm border border-slate-200 dark:border-slate-700/80 flex flex-col h-full justify-between">
      <div>
        {/* Header section */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className="bg-amber-50 text-amber-600 p-2 rounded-xl">
              <Sun className="w-5 h-5 " style={{ animationDuration: "30s" }} />
            </div>
            <div>
              <h3 className="font-display font-semibold text-lg text-slate-800 dark:text-slate-100 leading-tight">
                {getTranslation(userLang, "weatherAdvisory")}
              </h3>
              <p className="text-xs text-slate-400 font-medium">
                {getTranslation(userLang, "realtimeForecast")}
              </p>
            </div>
          </div>
          <span className="text-[10px] bg-amber-50 text-amber-700 font-bold px-2.5 py-1 rounded-full uppercase tracking-wider">
            {getTranslation(userLang, "liveInsights")}
          </span>
        </div>

        {/* Forecast Weather Panel */}
        <div className="bg-gradient-to-br from-slate-900 to-slate-950 text-white rounded-2xl p-4 mb-4 relative overflow-hidden shadow-md">
          <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:12px_12px]"></div>

          <div className="flex justify-between items-center z-10 relative">
            <div>
              <div className="flex items-center gap-1 text-slate-400 text-xs font-medium mb-1">
                <MapPin className="w-3.5 h-3.5 text-rose-400" />
                <span className="font-bold text-slate-300">{userCity}, {userState}</span>
              </div>
              <div className="flex items-baseline gap-1">
                <span className="text-3xl font-extrabold font-mono">{weather.temp}</span>
                <span className="text-lg text-slate-300">°C</span>
              </div>
              <span className="text-xs text-amber-400 font-bold block mt-1">{weather.rain}</span>
            </div>

            <div className="bg-slate-800/60 p-3 rounded-2xl border border-slate-700/55 flex flex-col items-center">
              {getWeatherIcon(weather.rain)}
              <span className="text-[9px] text-slate-400 font-bold tracking-wider mt-1.5 uppercase">
                {getTranslation(userLang, "weatherStation")}
              </span>
            </div>
          </div>

          {/* Quick Metrics columns */}
          <div className="grid grid-cols-3 gap-2 mt-4 pt-3 border-t border-slate-800/80 text-center z-10 relative">
            <div>
              <span className="text-[10px] text-slate-400 font-semibold block">{getTranslation(userLang, "soilType")}</span>
              <span className="text-xs text-slate-200 font-bold truncate block">{soilType.split(" ")[0]}</span>
            </div>
            <div>
              <span className="text-[10px] text-slate-400 font-semibold block">{getTranslation(userLang, "humidity")}</span>
              <span className="text-xs text-slate-200 font-mono font-bold block">{weather.humidity}%</span>
            </div>
            <div>
              <span className="text-[10px] text-slate-400 font-semibold block">{getTranslation(userLang, "windSpeed")}</span>
              <span className="text-xs text-slate-200 font-mono font-bold block">{weather.wind} km/h</span>
            </div>
          </div>
        </div>
      </div>

      {/* AI Recommendations Board Section */}
      <div>
        <AnimatePresence mode="wait">
          {loading ? (
            <div className="flex flex-col items-center justify-center gap-2 py-10 bg-slate-50 dark:bg-slate-800 rounded-2xl border border-dashed border-slate-200 dark:border-slate-700">
              <Sparkles className="w-6 h-6 text-amber-500 " />
              <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">{getTranslation(userLang, "loadingAdvisory")}</span>
            </div>
          ) : advisory ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-3"
            >
              {/* Optimal Window Callout */}
              <div className="bg-amber-50 border border-amber-200 rounded-2xl p-3.5 flex items-start gap-2.5">
                <Calendar className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <span className="text-[10px] font-bold text-amber-700 uppercase tracking-wide block">
                    {getTranslation(userLang, "actionWindow")}
                  </span>
                  <p className="text-xs font-semibold text-slate-800 dark:text-slate-100 leading-tight">
                    {advisory.optimalWindow}
                  </p>
                </div>
              </div>

              {/* Sowing & Plantation recommendations */}
              <div className="bg-slate-50 dark:bg-slate-800 rounded-2xl p-4 border border-slate-100 dark:border-slate-800 flex items-start gap-3">
                <div className="bg-emerald-100 text-emerald-800 p-1.5 rounded-lg shrink-0">
                  <Sprout className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs font-extrabold text-slate-700 dark:text-slate-200 uppercase tracking-wider mb-0.5">
                    {getTranslation(userLang, "sowingPlantation")}
                  </h4>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {advisory.sowingAdvisory}
                  </p>
                </div>
              </div>

              {/* Irrigation Schedule recommendations */}
              <div className="bg-slate-50 dark:bg-slate-800 rounded-2xl p-4 border border-slate-100 dark:border-slate-800 flex items-start gap-3">
                <div className="bg-blue-100 text-blue-800 p-1.5 rounded-lg shrink-0">
                  <Droplet className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs font-extrabold text-slate-700 dark:text-slate-200 uppercase tracking-wider mb-0.5">
                    {getTranslation(userLang, "irrigationSchedule")}
                  </h4>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {advisory.irrigationAdvisory}
                  </p>
                </div>
              </div>

              {/* Fertilizer Application recommendations */}
              <div className="bg-slate-50 dark:bg-slate-800 rounded-2xl p-4 border border-slate-100 dark:border-slate-800 flex items-start gap-3">
                <div className="bg-purple-100 text-purple-800 p-1.5 rounded-lg shrink-0">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs font-extrabold text-slate-700 dark:text-slate-200 uppercase tracking-wider mb-0.5">
                    {getTranslation(userLang, "fertilizerApp")}
                  </h4>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {advisory.fertilizerAdvisory}
                  </p>
                </div>
              </div>

              {/* Risk & Crop Defense Warnings */}
              {advisory.riskWarning && (
                <div className="bg-rose-50 rounded-2xl p-4 border border-rose-100 flex items-start gap-3">
                  <div className="bg-rose-100 text-rose-800 p-1.5 rounded-lg shrink-0">
                    <ShieldAlert className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-extrabold text-rose-800 uppercase tracking-wider mb-0.5">
                      {getTranslation(userLang, "cropDefense")}
                    </h4>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      {advisory.riskWarning}
                    </p>
                  </div>
                </div>
              )}
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>
    </div>
  );
}
