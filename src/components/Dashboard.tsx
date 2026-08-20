import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Sprout, LogOut, Radio, User, ShieldAlert, Sparkles, Phone, Lock, CheckCircle2, ChevronRight, Bell, CloudRain, WifiOff, Wifi, Activity, Cpu, Mic, ChevronDown, X, Scale, Settings } from "lucide-react";
import { NotificationItem } from "../types";

import VoiceAssistant from "./VoiceAssistant";
import CropDoctor from "./CropDoctor";
import SatelliteMonitoring from "./SatelliteMonitoring";
import IrrigationPredictor from "./IrrigationPredictor";
import WeatherAdvisory from "./WeatherAdvisory";
import Sandbox from "./Sandbox";
import SchemeMatcher from "./SchemeMatcher";
import { GEOGRAPHY_DATA } from "../data/geography";
import { getTranslation } from "../utils/translations";

import FeedbackSurvey from "./FeedbackSurvey";
export default function Dashboard() {
  // User Profile Data
  const [userLang, setUserLang] = useState(() => localStorage.getItem("userLang") || "English");
  const [userState, setUserState] = useState(() => localStorage.getItem("userState") || "Maharashtra");
  const [userCity, setUserCity] = useState(() => localStorage.getItem("userCity") || "Pune");
  const [userCrop, setUserCrop] = useState(() => localStorage.getItem("userCrop") || "Wheat");
  const [userName, setUserName] = useState(() => localStorage.getItem("userName") || "");

  const [isLoggedIn, setIsLoggedIn] = useState(() => localStorage.getItem("isLoggedIn") === "true");
  const [phoneNumber, setPhoneNumber] = useState(() => localStorage.getItem("phoneNumber") || "");
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState("");
  const [authLoading, setAuthLoading] = useState(false);
  const [isOfflineMode, setIsOfflineMode] = useState(() => localStorage.getItem("isOfflineMode") === "true");
  const [theme, setTheme] = useState(() => localStorage.getItem("theme") || "light");

  useEffect(() => {
    localStorage.setItem("theme", theme);
    if (theme === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [theme]);
  const [onboardingStep, setOnboardingStep] = useState(0); // 0 = Phone, 1 = OTP, 2 = Profile

  useEffect(() => {
    localStorage.setItem("userLang", userLang);
  }, [userLang]);

  useEffect(() => {
    localStorage.setItem("userState", userState);
  }, [userState]);

  useEffect(() => {
    localStorage.setItem("userCity", userCity);
  }, [userCity]);

  useEffect(() => {
    localStorage.setItem("userCrop", userCrop);
  }, [userCrop]);
  
  useEffect(() => {
    localStorage.setItem("userName", userName);
  }, [userName]);

  useEffect(() => {
    localStorage.setItem("isLoggedIn", isLoggedIn ? "true" : "false");
  }, [isLoggedIn]);

  useEffect(() => {
    localStorage.setItem("phoneNumber", phoneNumber);
  }, [phoneNumber]);

  useEffect(() => {
    localStorage.setItem("isOfflineMode", isOfflineMode ? "true" : "false");
  }, [isOfflineMode]);


  // Layout and Navigation states
  const [activeTab, setActiveTab] = useState<"briefing" | "doctor" | "schemes" | "health" | "sandbox" | "settings">("briefing");

  const [mandiPrice, setMandiPrice] = useState<string>("");
  const [mandiTrend, setMandiTrend] = useState<string>("");

  useEffect(() => {
    let isMounted = true;
    const fetchForecast = async () => {
      try {
        const res = await fetch("/api/sandbox/price-prediction", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ crop: userCrop, state: userState })
        });
        if (!res.ok) throw new Error("HTTP " + res.status);
        const data = await res.json();
        if (isMounted) {
          setMandiPrice(data.currentPrice);
          setMandiTrend(data.projectedTrend);
        }
      } catch (err) {
        if (isMounted) {
          setMandiPrice("₹3,250");
          setMandiTrend("Upward");
        }
      }
    };
    if (isLoggedIn) {
      fetchForecast();
    }
    return () => {
      isMounted = false;
    };
  }, [userCrop, userState, isLoggedIn]);
  
  const [isSurveyOpen, setIsSurveyOpen] = useState(false);

  useEffect(() => {
    if (localStorage.getItem("feedback_survey_completed") || localStorage.getItem("feedback_survey_dismissed")) return;
    let fallbackTimer: NodeJS.Timeout;
    let lastScrollY = window.scrollY;
    let lastScrollTime = Date.now();

    const handleMouseLeave = (e: MouseEvent) => {
      if (e.clientY <= 0) {
        setIsSurveyOpen(true);
      }
    };

    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      const currentTime = Date.now();
      const timeDiff = currentTime - lastScrollTime;
      
      if (timeDiff > 0 && lastScrollY - currentScrollY > 150 && timeDiff < 300) {
         if (!localStorage.getItem("feedback_survey_completed") && !localStorage.getItem("feedback_survey_dismissed")) {
            setIsSurveyOpen(true);
         }
      }
      
      lastScrollY = currentScrollY;
      lastScrollTime = currentTime;
    };

    if (!isSurveyOpen) {
      document.addEventListener("mouseleave", handleMouseLeave as EventListener);
      window.addEventListener("scroll", handleScroll);
      
      fallbackTimer = setTimeout(() => {
         if (!localStorage.getItem("feedback_survey_completed") && !localStorage.getItem("feedback_survey_dismissed")) {
           setIsSurveyOpen(true);
         }
      }, 45000);
    }

    return () => {
      document.removeEventListener("mouseleave", handleMouseLeave as EventListener);
      window.removeEventListener("scroll", handleScroll);
      clearTimeout(fallbackTimer);
    };
  }, [isSurveyOpen]);

  const [isVoiceOpen, setIsVoiceOpen] = useState(false);
  const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false);

  // Unified Notification alert list
  const [notifications, setNotifications] = useState<NotificationItem[]>([
    {
      id: "1",
      title: "ALERT: Critically Low Soil Moisture",
      message: "Satellite reports Sector Gamma moisture dropped to 18%. Crop stress imminent.",
      timestamp: "10 mins ago",
      severity: "alert",
      read: false
    },
    {
      id: "2",
      title: "ADVISORY: Perfect Sowing Window",
      message: "Weather patterns suggest ideal sowing thermal levels for Paddy crops.",
      timestamp: "1 hour ago",
      severity: "info",
      read: false
    }
  ]);

  const addNotification = (title: string, message: string, severity: "info" | "warning" | "alert") => {
    const newAlert: NotificationItem = {
      id: Math.random().toString(),
      title,
      message,
      timestamp: "Just now",
      severity,
      read: false
    };
    setNotifications((prev) => [newAlert, ...prev]);
  };

  const markAsRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  };

  // Auth flow simulation
  const handleSendOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (phoneNumber.length < 10) {
      alert("Please enter a valid 10-digit mobile number.");
      return;
    }
    setAuthLoading(true);
    setTimeout(() => {
      setAuthLoading(false);
      setOtpSent(true);
      setOnboardingStep(1);
      addNotification("OTP Sent", "Your secure login OTP code is 4321.", "info");
    }, 800);
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (otpCode !== "4321") {
      alert("Invalid OTP code. Use helper code 4321 for demo login.");
      return;
    }
    setAuthLoading(true);
    setTimeout(() => {
      setAuthLoading(false);
      setOnboardingStep(2);
    }, 600);
  };

  const handleToggleOfflineMode = () => {
    const newMode = !isOfflineMode;
    setIsOfflineMode(newMode);
    
    if (newMode) {
      addNotification(
        "Offline Mode Activated",
        "Sensors switched to edge simulation to preserve remote mobile data bands.",
        "warning"
      );
    } else {
      addNotification(
        "Network Link Restored",
        "Secured connection to Gemini Cloud-AI agronomist parameters.",
        "info"
      );
    }
  };

  return (
    <div className="min-h-screen bg-[#F6F8F6] text-slate-900 font-sans selection:bg-emerald-100 flex">
      
      {/* 1. SECURE AUTHENTICATION SCREEN FOR OTP LOGIN */}
      <AnimatePresence>
        {!isLoggedIn && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-950/80  z-50 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.95, y: 15 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 15 }}
              className="bg-white dark:bg-slate-900 rounded-3xl p-6 md:p-8 max-w-md w-full shadow-2xl relative overflow-hidden border border-slate-100 dark:border-slate-800 max-h-[92vh] overflow-y-auto no-scrollbar"
            >
              {/* Branding header inside login modal */}
              <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-emerald-500 via-teal-500 to-amber-500"></div>
              
              <div className="text-center mb-6 pt-2">
                <div className="bg-emerald-50 text-emerald-600 p-3.5 rounded-2xl inline-block mb-3.5 shadow-sm border border-emerald-100">
                  <Sprout className="w-8 h-8" />
                </div>
                <h2 className="font-display font-extrabold text-2xl text-slate-800 dark:text-slate-100 tracking-tight leading-none mb-1.5">
                  {getTranslation(userLang, "appName")}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                  {getTranslation(userLang, "tagline")}
                </p>
              </div>

              {onboardingStep === 0 && (
                /* Phone submission form */
                <form onSubmit={handleSendOtp} className="space-y-4">
                  <div>
                    <label className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block mb-1">
                      {getTranslation(userLang, "selectLang")}
                    </label>
                    <select
                      value={userLang}
                      onChange={(e) => setUserLang(e.target.value)}
                      className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl py-2 px-3 text-xs font-semibold focus:outline-none focus:border-emerald-500 text-slate-700 dark:text-slate-200"
                    >
                      <option value="Hindi">हिंदी (Hindi)</option>
                      <option value="English">English</option>
                      <option value="Marathi">मराठी (Marathi)</option>
                      <option value="Punjabi">ਪੰਜਾਬੀ (Punjabi)</option>
                      <option value="Gujarati">ગુજરાતી (Gujarati)</option>
                      <option value="Kannada">ಕನ್ನಡ (Kannada)</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block mb-1">
                      {getTranslation(userLang, "phoneLabel")}
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-2.5 text-xs text-slate-400 font-bold border-r border-slate-200 dark:border-slate-700 pr-2">
                        +91
                      </span>
                      <Phone className="absolute right-3 top-2.5 w-4 h-4 text-slate-300" />
                      <input
                        type="tel"
                        maxLength={10}
                        required
                        id="phone-input"
                        placeholder={getTranslation(userLang, "phonePlaceholder")}
                        value={phoneNumber}
                        onChange={(e) => setPhoneNumber(e.target.value.replace(/\D/g, ""))}
                        className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl py-2 px-3 pl-12 text-xs font-semibold focus:outline-hidden focus:border-emerald-500 text-slate-800 dark:text-slate-100"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={phoneNumber.length !== 10 || authLoading}
                    className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-400 text-white font-bold text-xs rounded-xl transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer mt-4"
                  >
                    {authLoading ? (
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                    ) : (
                      <>
                        {getTranslation(userLang, "secureLogin")}
                        <ChevronRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </form>
              )}

              {onboardingStep === 1 && (
                /* OTP Verification form */
                <form onSubmit={handleVerifyOtp} className="space-y-4">
                  <div>
                    <div className="flex justify-between mb-1">
                      <label className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">
                        Enter Secure OTP
                      </label>
                      <button
                        type="button"
                        onClick={() => { setOtpSent(false); setOnboardingStep(0); }}
                        className="text-[10px] text-emerald-600 font-bold hover:underline cursor-pointer"
                      >
                        Change Number
                      </button>
                    </div>
                    <div className="relative">
                      <Lock className="absolute left-3 top-2.5 w-4 h-4 text-slate-300" />
                      <input
                        type="text"
                        maxLength={4}
                        required
                        autoFocus
                        placeholder="4321"
                        value={otpCode}
                        onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ""))}
                        className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl py-2 px-3 pl-10 text-xs font-semibold focus:outline-hidden focus:border-emerald-500 text-slate-800 dark:text-slate-100 tracking-[0.5em] text-center"
                      />
                    </div>
                  </div>
                  <button
                    type="submit"
                    disabled={otpCode.length !== 4 || authLoading}
                    className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-400 text-white font-bold text-xs rounded-xl transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer mt-4"
                  >
                    {authLoading ? (
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                    ) : (
                      <>
                        Verify OTP <CheckCircle2 className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </form>
              )}

              {onboardingStep === 2 && (
                /* Profile Completion form */
                <form onSubmit={(e) => {
                  e.preventDefault();
                  setIsLoggedIn(true);
                  addNotification("Welcome!", "You are securely logged into your central farming hub.", "info");
                }} className="space-y-4">
                  <div>
                    <label className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block mb-1">Your Name</label>
                    <input
                      type="text"
                      value={userName}
                      onChange={e => setUserName(e.target.value)}
                      placeholder="Enter full name"
                      required
                      className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl py-2 px-3 text-xs font-semibold focus:outline-hidden focus:border-emerald-500 text-slate-800 dark:text-slate-100"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block mb-1">State</label>
                    <select
                      value={userState}
                      onChange={e => {
                        setUserState(e.target.value);
                        setUserCity(Object.keys(GEOGRAPHY_DATA[e.target.value]).length ? Object.keys(GEOGRAPHY_DATA[e.target.value].cities)[0] : "");
                      }}
                      className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl py-2 px-3 text-xs font-semibold focus:outline-hidden focus:border-emerald-500 text-slate-800 dark:text-slate-100"
                    >
                      {Object.keys(GEOGRAPHY_DATA).map(state => (
                        <option key={state} value={state}>{state}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block mb-1">City / Region</label>
                    <select
                      value={userCity}
                      onChange={e => {
                        setUserCity(e.target.value);
                        setUserCrop(GEOGRAPHY_DATA[userState].cities[e.target.value].crops[0]);
                      }}
                      className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl py-2 px-3 text-xs font-semibold focus:outline-hidden focus:border-emerald-500 text-slate-800 dark:text-slate-100"
                    >
                      {Object.keys(GEOGRAPHY_DATA[userState as keyof typeof GEOGRAPHY_DATA].cities).map(city => (
                        <option key={city} value={city}>{city}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block mb-1">Primary Crop</label>
                    <select
                      value={userCrop}
                      onChange={e => setUserCrop(e.target.value)}
                      className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl py-2 px-3 text-xs font-semibold focus:outline-hidden focus:border-emerald-500 text-slate-800 dark:text-slate-100"
                    >
                      {GEOGRAPHY_DATA[userState as keyof typeof GEOGRAPHY_DATA].cities[userCity].crops.map(crop => (
                        <option key={crop} value={crop}>{crop}</option>
                      ))}
                    </select>
                  </div>
                  <button type="submit" className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl transition-all shadow-md flex items-center justify-center gap-1.5 mt-2">
                    Complete Profile <CheckCircle2 className="w-4 h-4 text-emerald-200" />
                  </button>
                </form>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>


      {/* SIDEBAR (DESKTOP) */}
      <aside className="hidden md:flex flex-col w-64 h-screen fixed left-0 top-0 bg-slate-950 border-r border-slate-800 z-40">
        <div className="p-4 md:p-6 border-b border-slate-800 flex items-center gap-3">
          <div className="bg-emerald-500 p-2 rounded-xl text-white shadow-lg shadow-emerald-500/20">
            <Sprout className="w-6 h-6" />
          </div>
          <div>
            <h1 className="font-display font-bold text-lg text-white leading-tight">Khet-Seva</h1>
            <p className="text-[10px] text-emerald-400 font-semibold tracking-wider uppercase">AI Agronomist</p>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-2 overflow-y-auto no-scrollbar">
          <button
            onClick={() => setActiveTab("briefing")}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === "briefing"
                ? "bg-emerald-600 text-white shadow-md shadow-emerald-900/30"
                : "text-slate-400 hover:bg-slate-800 hover:text-slate-200"
            }`}
          >
            <CloudRain className="w-4 h-4" />
            <span>{getTranslation(userLang, "dailyBriefing")}</span>
          </button>

          <button
            onClick={() => setActiveTab("doctor")}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === "doctor"
                ? "bg-emerald-600 text-white shadow-md shadow-emerald-900/30"
                : "text-slate-400 hover:bg-slate-800 hover:text-slate-200"
            }`}
          >
            <ShieldAlert className="w-4 h-4" />
            <span>{getTranslation(userLang, "aiCropDoctor")}</span>
          </button>

          <button
            onClick={() => setActiveTab("schemes")}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === "schemes"
                ? "bg-emerald-600 text-white shadow-md shadow-emerald-900/30"
                : "text-slate-400 hover:bg-slate-800 hover:text-slate-200"
            }`}
          >
            <Scale className="w-4 h-4" />
            <span>Schemes</span>
          </button>

          <button
            onClick={() => setActiveTab("health")}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === "health"
                ? "bg-emerald-600 text-white shadow-md shadow-emerald-900/30"
                : "text-slate-400 hover:bg-slate-800 hover:text-slate-200"
            }`}
          >
            <Activity className="w-4 h-4" />
            <span>{getTranslation(userLang, "farmHealth")}</span>
          </button>

          <button
            onClick={() => setActiveTab("sandbox")}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === "sandbox"
                ? "bg-emerald-600 text-white shadow-md shadow-emerald-900/30"
                : "text-slate-400 hover:bg-slate-800 hover:text-slate-200"
            }`}
          >
            <Cpu className="w-4 h-4" />
            <span>{getTranslation(userLang, "advancedTools")}</span>
          </button>
          <button
            onClick={() => setActiveTab("settings")}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === "settings"
                ? "bg-emerald-600 text-white shadow-md shadow-emerald-900/30"
                : "text-slate-400 hover:bg-slate-800 hover:text-slate-200"
            }`}
          >
            <Settings className="w-4 h-4" />
            <span>Settings</span>
          </button>
        </nav>
        
        {/* Sidebar Bottom Profile Card */}
        <div className="p-4 border-t border-slate-800 bg-slate-950/20 flex items-center gap-3">
          <div className="flex-1 min-w-0">
            <p className="text-xs font-bold text-white truncate leading-tight">{userName || "Farmer"}</p>
            <p className="text-[9px] text-slate-500 font-mono leading-none truncate mt-0.5">+91 {phoneNumber || "9876543210"}</p>
          </div>
          <button
            onClick={() => {
              setIsLoggedIn(false);
              localStorage.removeItem("isLoggedIn");
            }}
            className="p-1.5 text-slate-500 dark:text-slate-400 hover:text-red-400 transition-colors cursor-pointer"
            title="Logout"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </aside>

      {/* MOBILE BOTTOM NAVIGATION BAR */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 h-16 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-700 z-40 flex justify-around items-center px-2 shadow-[0_-4px_20px_-10px_rgba(0,0,0,0.1)]">
        <button
          onClick={() => setActiveTab("briefing")}
          className={`flex flex-col items-center gap-1 py-1 px-2 rounded-xl transition-all cursor-pointer min-w-[50px] ${
            activeTab === "briefing" ? "text-emerald-600 font-extrabold" : "text-slate-400"
          }`}
        >
          <CloudRain className="w-5 h-5 shrink-0" />
          <span className="text-[9px] font-extrabold tracking-tight whitespace-nowrap">Daily</span>
        </button>

        <button
          onClick={() => setActiveTab("doctor")}
          className={`flex flex-col items-center gap-1 py-1 px-2 rounded-xl transition-all cursor-pointer min-w-[50px] ${
            activeTab === "doctor" ? "text-emerald-600 font-extrabold" : "text-slate-400"
          }`}
        >
          <ShieldAlert className="w-5 h-5 shrink-0" />
          <span className="text-[9px] font-extrabold tracking-tight whitespace-nowrap">AI</span>
        </button>

        {/* Highlighted Schemes Button */}
        <div className="relative -top-5">
          <button
            onClick={() => setActiveTab("schemes")}
            className={`flex flex-col items-center justify-center w-14 h-14 rounded-full shadow-lg border-[3px] border-[#F6F8F6] dark:border-slate-900 transition-all cursor-pointer ${
              activeTab === "schemes" 
                ? "bg-emerald-600 text-white shadow-emerald-600/30" 
                : "bg-emerald-50 text-emerald-600 dark:bg-slate-800 dark:text-emerald-400"
            }`}
          >
            <Scale className="w-6 h-6 shrink-0" />
          </button>
          <span className={`absolute -bottom-4 left-1/2 -translate-x-1/2 text-[9px] font-extrabold tracking-tight whitespace-nowrap ${activeTab === "schemes" ? "text-emerald-600" : "text-slate-400"}`}>
            Schemes
          </span>
        </div>

        <button
          onClick={() => setActiveTab("health")}
          className={`flex flex-col items-center gap-1 py-1 px-2 rounded-xl transition-all cursor-pointer min-w-[50px] ${
            activeTab === "health" ? "text-emerald-600 font-extrabold" : "text-slate-400"
          }`}
        >
          <Activity className="w-5 h-5 shrink-0" />
          <span className="text-[9px] font-extrabold tracking-tight whitespace-nowrap">Satellite</span>
        </button>

        <button
          onClick={() => setActiveTab("sandbox")}
          className={`flex flex-col items-center gap-1 py-1 px-2 rounded-xl transition-all cursor-pointer min-w-[50px] ${
            activeTab === "sandbox" ? "text-emerald-600 font-extrabold" : "text-slate-400"
          }`}
        >
          <Cpu className="w-5 h-5 shrink-0" />
          <span className="text-[9px] font-extrabold tracking-tight whitespace-nowrap">Advanced</span>
        </button>
      </nav>

      {/* MAIN PAGE CONTAINER WITH SIDEBAR OFFSET */}
      <div className="flex-1 md:pl-64 flex flex-col min-h-screen">
        
        {/* STICKY TOP HEADER */}
        <header className="sticky top-0 bg-[#F6F8F6]/90 dark:bg-slate-900/90 border-b border-slate-200/80 dark:border-slate-700/80 px-4 md:px-6 py-3.5 flex items-center justify-between gap-4 shadow-xs z-30">
          
          {/* Active Tab Title / Context */}
          <div className="flex items-center gap-2">
            <div className="md:hidden bg-emerald-600 p-1.5 rounded-lg text-white">
              <Sprout className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm md:text-base font-extrabold text-slate-800 dark:text-slate-100 tracking-tight leading-tight capitalize">
                {activeTab === "briefing" && `🌾 ${getTranslation(userLang, "dailyBriefing")}`}
                {activeTab === "doctor" && `🩺 ${getTranslation(userLang, "aiCropDoctor")}`}
                {activeTab === "health" && `📡 ${getTranslation(userLang, "farmHealth")}`}
                {activeTab === "sandbox" && `🔬 ${getTranslation(userLang, "advancedTools")}`}
                {activeTab === "schemes" && `⚖️ Schemes`}
                {activeTab === "settings" && `⚙️ Settings`}
              </h2>
            </div>
          </div>

          {/* Global Controls Row */}
          <div className="flex items-center gap-2 md:gap-3">
            
            {/* Voice AI Assistant Pulsing Mic Button */}
            <button
              id="header-voice-btn"
              onClick={() => setIsVoiceOpen(true)}
              className="relative flex items-center justify-center p-2 rounded-full bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-100 dark:bg-slate-800 dark:border-slate-700 dark:text-emerald-400 transition-all cursor-pointer shadow-xs group"
              title="Talk to AI Agronomist"
            >
              <span className="absolute -inset-0.5 rounded-full bg-emerald-400/20 group-hover:opacity-70"></span>
              <Mic className="w-4.5 h-4.5 relative z-10" />
              <span className="hidden lg:inline-block text-[10px] font-bold px-1 relative z-10">AI Voice</span>
            </button>

            {/* Rural Offline Mode Toggle switch */}
            <button
              id="header-offline-toggle"
              onClick={handleToggleOfflineMode}
              className={`flex items-center gap-1 px-3 py-1.5 rounded-full text-[10px] font-extrabold transition-all border cursor-pointer ${
                isOfflineMode
                  ? "bg-amber-500 text-white border-amber-400 shadow-xs"
                  : "bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-200 shadow-xs"
              }`}
              title="Toggle Rural Standby Offline Simulation"
            >
              <div className={`w-1.5 h-1.5 rounded-full ${isOfflineMode ? "bg-white" : "bg-emerald-500"}`}></div>
              <span className="hidden sm:inline">{isOfflineMode ? "Simulated Offline" : "Network Live"}</span>
              <span className="sm:hidden">{isOfflineMode ? "Offline" : "Live"}</span>
            </button>

            {/* Secure User Profile Dropdown container */}
            <div className="relative">
              <button
                id="profile-dropdown-btn"
                onClick={() => setIsProfileDropdownOpen(!isProfileDropdownOpen)}
                className="flex items-center gap-1.5 bg-white border border-slate-200 hover:border-slate-300 dark:bg-slate-800 dark:border-slate-700 rounded-full px-3 py-1.5 text-slate-800 dark:text-slate-100 font-bold transition-all shadow-2xs cursor-pointer"
              >
                <span className="hidden md:inline-block text-[10px] max-w-16 truncate">{userName || "Farmer"}</span>
                <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform ${isProfileDropdownOpen ? "rotate-180" : ""}`} />
              </button>
              <AnimatePresence>
                {isProfileDropdownOpen && (
                  <>
                    {/* Backdrop to close dropdown on tap */}
                    <div className="fixed inset-0 z-40" onClick={() => setIsProfileDropdownOpen(false)}></div>
                    
                    <motion.div
                      initial={{ opacity: 0, y: 10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 10, scale: 0.95 }}
                      transition={{ duration: 0.15 }}
                      className="absolute right-0 mt-2 w-64 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-700/80 rounded-2xl shadow-xl py-3 px-4 z-50 text-left"
                    >

                      <div className="pb-2 border-b border-slate-100 dark:border-slate-800 mb-2">
                        <p className="text-[8px] text-emerald-600 font-extrabold uppercase tracking-widest">Farmer Account</p>
                        <h4 className="text-xs font-bold text-slate-800 dark:text-slate-100 mt-0.5">{userName || "Farmer"}</h4>
                        <p className="text-[10px] text-slate-400 font-mono mt-0.5">+91 {phoneNumber || "9876543210"}</p>
                      </div>
                      <div className="space-y-1.5 text-[10px] font-medium text-slate-600 dark:text-slate-300 mb-3">
                        <div className="flex items-center justify-between">
                          <span className="text-slate-400">Language:</span>
                          <select
                            value={userLang}
                            onChange={(e) => setUserLang(e.target.value)}
                            className="bg-slate-50 border border-slate-200 rounded-md py-0.5 px-1.5 text-[10px] font-bold focus:outline-none focus:border-emerald-500 text-slate-700 cursor-pointer"
                          >
                            <option value="Hindi">हिंदी (Hindi)</option>
                            <option value="English">English</option>
                            <option value="Marathi">मराठी (Marathi)</option>
                            <option value="Punjabi">ਪੰਜਾਬੀ (Punjabi)</option>
                            <option value="Gujarati">ગુજરાતી (Gujarati)</option>
                            <option value="Kannada">ಕನ್ನಡ (Kannada)</option>
                          </select>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-slate-400">Security:</span>
                          <span className="text-emerald-600 font-bold bg-emerald-50 px-1.5 py-0.5 rounded-sm">OTP Verified</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-slate-400">Region:</span>
                          <span className="text-slate-700 dark:text-slate-200">Maharashtra, India</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-slate-400">System Link:</span>
                          <span className="text-slate-700 dark:text-slate-200 font-mono bg-slate-50 dark:bg-slate-800 px-1 rounded-sm">KS-SECURE-{phoneNumber.slice(-4) || "4321"}-ACTIVE</span>
                        </div>
                      </div>
                      <button
                        onClick={() => {
                          setIsProfileDropdownOpen(false);
                          setActiveTab("settings");
                        }}
                        className="w-full py-1.5 mb-2 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 dark:bg-emerald-900/30 dark:border-emerald-800 text-emerald-700 dark:text-emerald-400 text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1"
                      >
                        <Settings className="w-3.5 h-3.5" />
                        Settings & Preferences
                      </button>
                      <button
                        onClick={() => {
                          setIsProfileDropdownOpen(false);
                          setIsLoggedIn(false);
                        }}
                        className="w-full py-1.5 bg-red-50 hover:bg-red-100 border border-red-100 text-red-600 text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1"

                          >
                            <LogOut className="w-3.5 h-3.5" />
                            Log Out Session
                          </button>
                        </motion.div>
                      </>
                    )}
                  </AnimatePresence>
                </div>

              </div>
            </header>

            {/* MAIN CONTENT WORKSPACE */}
            <main className="flex-1 p-4 md:p-6 pb-24 md:pb-8">
              
              {/* Global Offline Mode Banner if active */}
              <AnimatePresence>
                {isOfflineMode && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="bg-amber-50 border border-amber-200 rounded-2xl p-3.5 flex items-start gap-3 mb-6 shadow-2xs overflow-hidden"
                  >
                    <WifiOff className="w-4.5 h-4.5 text-amber-600 shrink-0 mt-0.5 " />
                    <div>
                      <h4 className="text-[10px] font-extrabold text-amber-800 uppercase tracking-wider">Edge-Computing Standby Active</h4>
                      <p className="text-xs text-slate-600 dark:text-slate-300 leading-normal">
                        Your mobile terminal has entered simulated rural offline mode. Disease scan logs and voice queries will utilize rapid local fallback computations to prevent telemetry signal drops in rural terrain.
                      </p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Dynamic Switchable Tab Views with Staggered Entrance */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeTab}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.2 }}
                >
                  {activeTab === "briefing" && (
                    <div className="max-w-4xl mx-auto">
                      <WeatherAdvisory
                        isOfflineMode={isOfflineMode}
                        addNotification={addNotification}
                        userState={userState}
                        userCity={userCity}
                        userCrop={userCrop}
                      />
                    </div>
                  )}

                  {activeTab === "doctor" && (
                    <div className="max-w-2xl mx-auto">
                      <CropDoctor
                        isOfflineMode={isOfflineMode}
                        addNotification={addNotification}
                        userCrop={userCrop}
                        userLang={userLang}
                      />
                    </div>
                  )}

                  {activeTab === "schemes" && (
                    <div>
                      <SchemeMatcher
                        userState={userState}
                        userCity={userCity}
                        userCrop={userCrop}
                        userLang={userLang}
                        addNotification={addNotification}
                      />
                    </div>
                  )}

                  {activeTab === "health" && (
                    <div className="grid lg:grid-cols-2 gap-6 items-start">
                      <SatelliteMonitoring
                        notifications={notifications}
                        addNotification={addNotification}
                        markAsRead={markAsRead}
                        userState={userState}
                        userCity={userCity}
                        userCrop={userCrop}
                        userLang={userLang}
                        mandiPrice={mandiPrice}
                      />
                      <IrrigationPredictor
                        isOfflineMode={isOfflineMode}
                        addNotification={addNotification}
                        userState={userState}
                        userCity={userCity}
                        userCrop={userCrop}
                        userLang={userLang}
                        mandiPrice={mandiPrice}
                      />
                    </div>
                  )}

                  {activeTab === "sandbox" && (
                    <div>
                      <Sandbox
                        isOfflineMode={isOfflineMode}
                        addNotification={addNotification}
                        userState={userState}
                        userCity={userCity}
                        userCrop={userCrop}
                        userLang={userLang}
                      />
                    </div>
                  )}

                  {activeTab === "settings" && (
                    <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 shadow-sm border border-slate-200 dark:border-slate-700/80">
                      <h3 className="font-display font-semibold text-lg text-slate-800 dark:text-slate-100 leading-tight mb-4">
                        Settings
                      </h3>
                      <div className="space-y-4 max-w-lg">
                        
                        {/* Logout Option */}
                        <div className="bg-slate-50 dark:bg-slate-800 p-4 rounded-xl border border-slate-100 dark:border-slate-800 flex items-center justify-between">
                           <div>
                              <h4 className="text-sm font-bold text-slate-800 dark:text-slate-100">Account Session</h4>
                              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Log out of your current session</p>
                           </div>
                           <button 
                              onClick={() => {
                                setIsLoggedIn(false);
                                localStorage.removeItem("isLoggedIn");
                                setActiveTab("briefing");
                              }}
                              className="px-4 py-2 bg-red-50 hover:bg-red-100 text-red-600 border border-red-100 rounded-xl text-xs font-bold shadow-sm transition-all flex items-center gap-2"
                           >
                              <LogOut className="w-3.5 h-3.5" />
                              Log Out
                           </button>
                        </div>

                        {/* Language Options */}
                        <div className="bg-slate-50 dark:bg-slate-800 p-4 rounded-xl border border-slate-100 dark:border-slate-800 flex items-center justify-between">
                           <div>
                              <h4 className="text-sm font-bold text-slate-800 dark:text-slate-100">Language</h4>
                              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Select your preferred language</p>
                           </div>
                           <select
                              value={userLang}
                              onChange={(e) => setUserLang(e.target.value)}
                              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl py-2 px-3 text-xs font-bold focus:outline-none focus:border-emerald-500 text-slate-700 dark:text-slate-200 cursor-pointer shadow-sm"
                           >
                              <option value="Hindi">हिंदी (Hindi)</option>
                              <option value="English">English</option>
                              <option value="Marathi">मराठी (Marathi)</option>
                              <option value="Punjabi">ਪੰਜਾਬੀ (Punjabi)</option>
                              <option value="Gujarati">ગુજરાતી (Gujarati)</option>
                              <option value="Kannada">ಕನ್ನಡ (Kannada)</option>
                           </select>
                        </div>

                        {/* Appearance Option */}
                        <div className="bg-slate-50 dark:bg-slate-800 p-4 rounded-xl border border-slate-100 dark:border-slate-800 flex items-center justify-between">
                           <div>
                              <h4 className="text-sm font-bold text-slate-800 dark:text-slate-100">Appearance</h4>
                              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Toggle light or dark theme</p>
                           </div>
                           <div className="flex bg-slate-200/50 p-1 rounded-xl">
                              <button 
                                onClick={() => setTheme("light")}
                                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all shadow-sm ${theme === "light" ? "bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100" : "text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:text-slate-200"}`}
                              >
                                Light
                              </button>
                              <button 
                                onClick={() => setTheme("dark")}
                                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all shadow-sm ${theme === "dark" ? "bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100" : "text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:text-slate-200"}`}
                              >
                                Dark
                              </button>
                           </div>
                        </div>

                        {/* Provide Feedback */}
                        <div className="bg-slate-50 dark:bg-slate-800 p-4 rounded-xl border border-slate-100 dark:border-slate-800 flex items-center justify-between">
                           <div>
                              <h4 className="text-sm font-bold text-slate-800 dark:text-slate-100">Provide Feedback</h4>
                              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Share your thoughts on the platform</p>
                           </div>
                           <button 
                              onClick={() => setIsSurveyOpen(true)}
                              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-sm transition-all"
                           >
                              Open Survey
                           </button>
                        </div>

                      </div>
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>

            </main>
          </div>

          {/* GLOBAL OVERLAY MODAL FOR VOICE ASSISTANT */}
          <AnimatePresence>
            {isVoiceOpen && (
              <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                {/* Backdrop Blur overlay */}
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onClick={() => setIsVoiceOpen(false)}
                  className="fixed inset-0 bg-slate-950/60 "
                ></motion.div>

                {/* Voice Assistant Modal Box */}
                <motion.div
                  initial={{ opacity: 0, scale: 0.95, y: 20 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: 20 }}
                  transition={{ duration: 0.25 }}
                  className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl shadow-2xl relative w-full max-w-xl overflow-hidden z-50 flex flex-col"
                >
                  {/* Top Bar with Close button */}
                  <div className="px-5 py-3.5 bg-slate-50 dark:bg-slate-800 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      <Mic className="w-4 h-4 text-emerald-600 " />
                      <span className="text-xs font-bold text-slate-800 dark:text-slate-100">Voice-Based AI Farming Assistant</span>
                    </div>
                    <button
                      onClick={() => setIsVoiceOpen(false)}
                      className="p-1 text-slate-400 hover:text-slate-600 dark:text-slate-300 rounded-full hover:bg-slate-200 transition-colors cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Body carrying the existing VoiceAssistant component */}
                  <div className="p-4 overflow-y-auto max-h-[80vh]">
                    <VoiceAssistant
                      isOfflineMode={isOfflineMode}
                      addNotification={addNotification}
                      userLang={userLang}
                      onLanguageChange={setUserLang}
                    />
                  </div>
                </motion.div>
              </div>
            )}
          </AnimatePresence>
      <FeedbackSurvey isOpen={isSurveyOpen} onClose={() => setIsSurveyOpen(false)} />
    </div>
  );
}
