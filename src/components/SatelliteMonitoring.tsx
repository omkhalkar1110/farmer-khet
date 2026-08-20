import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Layers, MapPin, AlertTriangle, ShieldCheck, RefreshCw, Radio, Bell, Eye } from "lucide-react";
import { NotificationItem } from "../types";
import { GEOGRAPHY_DATA } from "../data/geography";
import { getTranslation } from "../utils/translations";

interface SatelliteMonitoringProps {
  notifications: NotificationItem[];
  addNotification: (title: string, msg: string, severity: "info" | "warning" | "alert") => void;
  markAsRead: (id: string) => void;
  userState: string;
  userCity: string;
  userCrop: string;
  userLang?: string;
  mandiPrice?: string;
}

interface SectorInfo {
  id: string;
  name: string;
  ndvi: number; // Normalized Difference Vegetation Index (0 to 1)
  moisture: number; // Soil moisture %
  temp: number; // Leaf canopy temp in °C
  crop: string;
  status: "Optimal" | "Stressed" | "Drought Risk" | "Ready";
}

export default function SatelliteMonitoring({
  notifications,
  addNotification,
  markAsRead,
  userState,
  userCity,
  userCrop,
  userLang = "English",
  mandiPrice
}: SatelliteMonitoringProps) {
  const cityData = GEOGRAPHY_DATA[userState as keyof typeof GEOGRAPHY_DATA]?.cities[userCity];
  const lat = cityData?.lat ?? 19.076;
  const lon = cityData?.lon ?? 72.877;
  const cityCrops = cityData?.crops ?? ["Wheat", "Sugarcane"];

  const buildInitialSectors = (): SectorInfo[] => [
    { id: "A", name: "", ndvi: 0.82, moisture: 64, temp: 26, crop: userCrop, status: "Optimal" }
  ];

  const [sectors, setSectors] = useState<SectorInfo[]>(buildInitialSectors);
  const [selectedSector, setSelectedSector] = useState<SectorInfo>(sectors[0]);
  const [activeOverlay, setActiveOverlay] = useState<"NDVI" | "Moisture" | "Thermal">("NDVI");
  const [isSyncing, setIsSyncing] = useState(false);

  // Re-seed sectors on crop or regional changes
  useEffect(() => {
    const freshSectors = buildInitialSectors();
    setSectors(freshSectors);
    setSelectedSector(freshSectors[0]);
  }, [userState, userCity, userCrop]);

  const handleSyncSatellite = () => {
    setIsSyncing(true);
    setTimeout(() => {
      setIsSyncing(false);
      const modifiedSectors = sectors.map((s) => {
        const deltaNDVI = (Math.random() - 0.5) * 0.05;
        const deltaMoisture = Math.floor((Math.random() - 0.5) * 6);
        const newMoisture = Math.max(10, Math.min(95, s.moisture + deltaMoisture));
        let newStatus = s.status;
        if (newMoisture < 20) newStatus = "Drought Risk";
        else if (newMoisture > 70 && s.ndvi > 0.85) newStatus = "Ready";
        else newStatus = "Optimal";

        return {
          ...s,
          ndvi: parseFloat(Math.min(1.0, Math.max(0.1, s.ndvi + deltaNDVI)).toFixed(2)),
          moisture: newMoisture,
          status: newStatus
        };
      });
      setSectors(modifiedSectors);

      const targetSec = modifiedSectors.find((s) => s.id === selectedSector.id);
      if (targetSec) setSelectedSector(targetSec);

      addNotification(
        "Satellite Sync Complete",
        `Refreshed Sentinel-2 orbit maps for ${userCity}. Sector Gamma moisture remains critically dry.`,
        "warning"
      );
    }, 1200);
  };

  const getOverlayStyle = (sector: SectorInfo) => {
    if (activeOverlay === "NDVI") {
      if (sector.ndvi > 0.8) return "bg-emerald-600 border-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.3)]";
      if (sector.ndvi > 0.6) return "bg-green-500 border-green-400";
      if (sector.ndvi > 0.4) return "bg-amber-400 border-amber-300";
      return "bg-red-500 border-red-400 ";
    } else if (activeOverlay === "Moisture") {
      if (sector.moisture > 60) return "bg-blue-600 border-blue-500";
      if (sector.moisture > 40) return "bg-blue-400 border-blue-300";
      if (sector.moisture > 25) return "bg-sky-200 border-sky-100 text-slate-800 dark:text-slate-100";
      return "bg-orange-400 border-orange-300 ";
    } else {
      if (sector.temp > 32) return "bg-red-500 border-red-400 ";
      if (sector.temp > 27) return "bg-orange-400 border-orange-300";
      return "bg-emerald-500 border-emerald-400";
    }
  };

  return (
    <div id="satellite-monitoring-card" className="bg-white dark:bg-slate-900 rounded-3xl p-6 shadow-sm border border-slate-200 dark:border-slate-700/80 h-full flex flex-col justify-between">
      <div>
        {/* Header section */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className="bg-blue-50 text-blue-600 p-2 rounded-xl">
              <Radio className="w-5 h-5 " />
            </div>
            <div>
              <h3 className="font-display font-semibold text-lg text-slate-800 dark:text-slate-100 leading-tight">
                {getTranslation(userLang, "satelliteMonitoring")}
              </h3>
              <p className="text-xs text-slate-400 font-medium">
                {getTranslation(userLang, "sentinelDiagnostics")}
              </p>
            </div>
          </div>

          <button
            id="sync-satellite-btn"
            onClick={handleSyncSatellite}
            disabled={isSyncing}
            className="flex items-center gap-1.5 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:bg-slate-800 disabled:opacity-50 text-slate-600 dark:text-slate-300 px-3 py-1.5 rounded-xl text-xs font-bold transition-all border border-slate-100 dark:border-slate-800 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? "" : ""}`} />
            {getTranslation(userLang, "syncOrbit")}
          </button>
        </div>

        {/* Orbit Filter Controls */}
        <div className="mb-4 bg-slate-50 dark:bg-slate-800 p-1 rounded-xl flex gap-1">
          {["NDVI", "Moisture", "Thermal"].map((mode) => (
            <button
              key={mode}
              id={`overlay-btn-${mode}`}
              onClick={() => setActiveOverlay(mode as any)}
              className={`flex-1 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                activeOverlay === mode
                  ? "bg-white dark:bg-slate-900 text-blue-700 shadow-xs"
                  : "text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:text-slate-100"
              }`}
            >
              {mode === "NDVI"
                ? getTranslation(userLang, "vegIndex")
                : mode === "Moisture"
                ? getTranslation(userLang, "soilMoisture")
                : getTranslation(userLang, "canopyTemp")}
            </button>
          ))}
        </div>

        {/* Inspector panel for Selected Land Division */}
        <div className="bg-slate-50 dark:bg-slate-800 rounded-2xl p-4 border border-slate-100 dark:border-slate-800">
          <div className="flex justify-between items-center mb-2.5">
            <div>
              <h4 className="text-xs font-bold text-slate-800 dark:text-slate-100 uppercase tracking-wide">
                {selectedSector.name ? `${selectedSector.name} ` : ""}{getTranslation(userLang, "inspectorTitle")}
              </h4>
              <p className="text-[10px] text-slate-500 dark:text-slate-400 font-bold mt-0.5">
                {selectedSector.crop} {mandiPrice ? <span className="text-emerald-600 bg-emerald-50 px-1 py-0.5 rounded ml-1">Forecast: {mandiPrice}/Qtl</span> : ""}
              </p>
            </div>
            <span
              className={`text-[10px] px-2 py-0.5 rounded-sm font-bold border ${
                selectedSector.status === "Optimal"
                  ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                  : selectedSector.status === "Ready"
                  ? "bg-blue-50 text-blue-700 border-blue-200"
                  : "bg-red-50 text-red-700 border-red-200"
              }`}
            >
              {selectedSector.status}
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="bg-white dark:bg-slate-900 p-2 rounded-xl border border-slate-100 dark:border-slate-800">
              <span className="text-[9px] text-slate-400 font-semibold block">
                {getTranslation(userLang, "vegIndex")}
              </span>
              <span className="text-sm font-bold text-slate-700 dark:text-slate-200 font-mono">{selectedSector.ndvi}</span>
              <span className="text-[8px] text-emerald-600 block font-bold">Good cover</span>
            </div>
            <div className="bg-white dark:bg-slate-900 p-2 rounded-xl border border-slate-100 dark:border-slate-800">
              <span className="text-[9px] text-slate-400 font-semibold block">
                {getTranslation(userLang, "soilMoisture")}
              </span>
              <span className="text-sm font-bold text-slate-700 dark:text-slate-200 font-mono">
                {selectedSector.moisture}%
              </span>
              <span
                className={`text-[8px] block font-bold ${
                  selectedSector.moisture < 20 ? "text-red-500 " : "text-slate-500 dark:text-slate-400"
                }`}
              >
                {selectedSector.moisture < 25 ? "Critically Dry" : "Healthy"}
              </span>
            </div>
            <div className="bg-white dark:bg-slate-900 p-2 rounded-xl border border-slate-100 dark:border-slate-800">
              <span className="text-[9px] text-slate-400 font-semibold block">
                {getTranslation(userLang, "canopyTemp")}
              </span>
              <span className="text-sm font-bold text-slate-700 dark:text-slate-200 font-mono">{selectedSector.temp}°C</span>
              <span className="text-[8px] text-slate-500 dark:text-slate-400 block">Optimal warmth</span>
            </div>
          </div>
        </div>
      </div>

      {/* Dynamic Early Warning Notification Hub */}
      <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs text-slate-600 dark:text-slate-300 font-bold flex items-center gap-1">
            <Bell className="w-4 h-4 text-amber-500 shrink-0 " /> Sentinel-2 Alert Hub
          </span>
          <span className="text-[10px] text-slate-400 font-mono">
            {notifications.filter((n) => !n.read).length} {getTranslation(userLang, "unreadAlerts")}
          </span>
        </div>

        <div className="max-h-[110px] overflow-y-auto space-y-1.5 no-scrollbar">
          <AnimatePresence initial={false}>
            {notifications.length === 0 ? (
              <p className="text-xs text-slate-400 italic text-center py-2">
                No active satellite warning alerts.
              </p>
            ) : (
              notifications.map((item) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 10 }}
                  className={`p-2 rounded-xl border transition-all flex justify-between items-start text-left gap-2 ${
                    item.read ? "bg-slate-50 dark:bg-slate-800 border-slate-100 dark:border-slate-800" : "bg-orange-50/55 border-orange-100"
                  }`}
                >
                  <div className="min-w-0">
                    <p className="text-[10px] font-bold text-slate-800 dark:text-slate-100 flex items-center gap-1 leading-tight">
                      {item.severity === "alert" && (
                        <AlertTriangle className="w-3.5 h-3.5 text-red-500 shrink-0" />
                      )}
                      {item.title}
                    </p>
                    <p className="text-[9px] text-slate-600 dark:text-slate-300 leading-tight mt-0.5 break-words">
                      {item.message}
                    </p>
                  </div>

                  {!item.read && (
                    <button
                      id={`read-alert-btn-${item.id}`}
                      onClick={() => markAsRead(item.id)}
                      className="text-[9px] text-blue-600 hover:text-blue-800 font-bold px-1 py-0.5 rounded-sm shrink-0 uppercase cursor-pointer"
                    >
                      {getTranslation(userLang, "acknowledge")}
                    </button>
                  )}
                </motion.div>
              ))
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
