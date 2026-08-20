import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Mic, MicOff, Volume2, VolumeX, Sparkles, Languages, ChevronRight, HelpCircle } from "lucide-react";

interface VoiceAssistantProps {
  isOfflineMode: boolean;
  addNotification: (title: string, msg: string, severity: "info" | "warning" | "alert") => void;
  userLang?: string;
  onLanguageChange?: (lang: string) => void;
}

const PRESET_QUERIES = [
  { text: "What is the best fertilizer for my crops?", label: "Crop fertilizer advice", lang: "English" },
  { text: "धान की फसल में खरपतवार नियंत्रण कैसे करें?", label: "Weed control in paddy", lang: "Hindi" },
  { text: "कपाशीवरील लाल्या रोगाचे उपाय काय आहेत?", label: "Cotton Lalya cure", lang: "Marathi" },
  { text: "వరి పంటలో నీటి యాజమాన్యం ఎలా ఉండాలి?", label: "Rice water management", lang: "Telugu" },
  { text: "ಗೋಧಿ ಬೆಳೆಗೆ ಯಾವ ಗೊಬ್ಬರ ಹಾಕಬೇಕು?", label: "Wheat fertilizer", lang: "Kannada" }
];

export default function VoiceAssistant({
  isOfflineMode,
  addNotification,
  userLang = "English",
  onLanguageChange
}: VoiceAssistantProps) {
  const [selectedLang, setSelectedLang] = useState<string>(userLang);
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [customText, setCustomText] = useState<string>("");
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [voiceResponse, setVoiceResponse] = useState<any | null>(null);
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [speechError, setSpeechError] = useState<string | null>(null);

  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const speechVolumeInterval = useRef<NodeJS.Timeout | null>(null);
  const [soundBars, setSoundBars] = useState<number[]>([12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12]);
  const recognitionRef = useRef<any>(null);

  const languages = [
    { code: "Hindi", name: "हिंदी" },
    { code: "English", name: "English" },
    { code: "Marathi", name: "मराठी" },
    { code: "Telugu", name: "తెలుగు" },
    { code: "Kannada", name: "ಕನ್ನಡ" },
    { code: "Punjabi", name: "ਪੰਜਾਬੀ" }
  ];

  // Map chosen language code to standard browser BCP-47 locale tags
  const getLanguageTag = (lang: string) => {
    const tags: Record<string, string> = {
      "Hindi": "hi-IN",
      "English": "en-IN",
      "Marathi": "mr-IN",
      "Telugu": "te-IN",
      "Kannada": "kn-IN",
      "Punjabi": "pa-IN",
      "Tamil": "ta-IN",
      "Gujarati": "gu-IN"
    };
    return tags[lang] || "hi-IN";
  };

  useEffect(() => {
    setSelectedLang(userLang);
  }, [userLang]);

  // Handle active visualization pulses when speaking or recording
  useEffect(() => {
    if (isRecording || isSpeaking) {
      speechVolumeInterval.current = setInterval(() => {
        setSoundBars(Array.from({ length: 12 }, () => Math.floor(Math.random() * 45) + 10));
      }, 100);
    } else {
      if (speechVolumeInterval.current) clearInterval(speechVolumeInterval.current);
      setSoundBars(Array.from({ length: 12 }, () => 12));
    }
    return () => {
      if (speechVolumeInterval.current) clearInterval(speechVolumeInterval.current);
    };
  }, [isRecording, isSpeaking]);

  // Clean up timers & speech on unmount
  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      stopSpeaking();
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch (e) {}
      }
    };
  }, []);

  // Configure Speech Recognition
  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      try {
        const rec = new SpeechRecognition();
        rec.continuous = false;
        rec.interimResults = false;
        rec.lang = getLanguageTag(selectedLang);

        rec.onstart = () => {
          setIsRecording(true);
          setSpeechError(null);
        };

        rec.onresult = (event: any) => {
          const transcript = event.results[0][0].transcript;
          if (transcript) {
            setCustomText(transcript);
            triggerVoiceQuery(transcript);
          }
        };

        rec.onerror = (event: any) => {
          console.warn("Speech Recognition Error:", event.error);
          setSpeechError(event.error);
          setIsRecording(false);

          if (event.error === "not-allowed" || event.error === "permission-blocked") {
            addNotification(
              "Microphone Access Warning",
              "Microphone access blocked. Falling back to voice simulation model.",
              "warning"
            );
            runSimulationRecording();
          }
        };

        rec.onend = () => {
          setIsRecording(false);
        };

        recognitionRef.current = rec;
      } catch (err) {
        console.warn("Speech recognition setup error:", err);
      }
    }
  }, [selectedLang]);

  // Web Speech Synthesis (Text-to-Speech)
  const speakText = (text: string) => {
    if (!text) return;
    try {
      window.speechSynthesis.cancel(); // Stop any currently active speaking

      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = getLanguageTag(selectedLang);
      
      utterance.onstart = () => {
        setIsSpeaking(true);
      };
      utterance.onend = () => {
        setIsSpeaking(false);
      };
      utterance.onerror = (e) => {
        console.warn("Speech synthesis error:", e);
        setIsSpeaking(false);
      };

      // Try to match a localized Indian voice
      const voices = window.speechSynthesis.getVoices();
      const tag = getLanguageTag(selectedLang);
      const matchingVoice = voices.find(v => v.lang.startsWith(tag) || v.lang.includes(tag));
      if (matchingVoice) {
        utterance.voice = matchingVoice;
      }

      window.speechSynthesis.speak(utterance);
    } catch (e) {
      console.warn("Web Speech synthesis failed:", e);
      setIsSpeaking(false);
    }
  };

  const stopSpeaking = () => {
    try {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    } catch (e) {}
  };

  const runSimulationRecording = () => {
    setIsRecording(true);
    addNotification(
      "Microphone Simulation Mode",
      `Simulating speech input in ${selectedLang} for current sandbox environment.`,
      "info"
    );

    timerRef.current = setTimeout(() => {
      setIsRecording(false);
      const autoQueries: Record<string, string> = {
        "Hindi": "धान की फसल के लिए सर्वोत्तम खाद कौन सा है?",
        "Marathi": "कपाशीवरील लाल्या रोगाचे उपाय सांगा.",
        "Telugu": "వరి పంటలో నీటి యాజమాన్యం ఎలా ఉండాలి?",
        "Tamil": "நெல் பயிர் மேலாண்மை எப்படி?",
        "Kannada": "ಭತ್ತದ ಬೆಳೆ ರೋಗ ನಿವಾರಣೆ ಹೇಗೆ?",
        "Punjabi": "ਝੋਨੇ ਦੀ ਫਸल ਵਿੱਚ ਪਾਣੀ ਦਾ ਪ੍ਰਬੰਧ ਕਿਵੇਂ ਕਰੀਏ?"
      };
      const query = autoQueries[selectedLang] || "Best organic fertilizer for farming crops?";
      setCustomText(query);
      triggerVoiceQuery(query);
    }, 4000);
  };

  const handleMicToggle = () => {
    if (isProcessing) return;
    
    stopSpeaking();

    if (isRecording) {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch (e) {
          setIsRecording(false);
        }
      } else {
        if (timerRef.current) clearTimeout(timerRef.current);
        setIsRecording(false);
        triggerVoiceQuery(customText || "धान की फसल के लिए सर्वोत्तम खाद कौन सा है?");
      }
    } else {
      setVoiceResponse(null);
      setSpeechError(null);

      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRecognition && recognitionRef.current) {
        try {
          recognitionRef.current.start();
        } catch (err) {
          console.warn("Failed to start SpeechRecognition directly, running simulation:", err);
          runSimulationRecording();
        }
      } else {
        runSimulationRecording();
      }
    }
  };

  const triggerVoiceQuery = async (queryText: string) => {
    if (!queryText.trim()) return;
    setIsProcessing(true);
    setIsSpeaking(false);
    
    try {
      const response = await fetch("/api/voice-assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          query: queryText,
          language: selectedLang
        })
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      setVoiceResponse(data);
      
      addNotification(
        `Khet-Guru (${selectedLang})`,
        `Replied: "${(data.englishTranslation || "Response received").substring(0, 45)}..."`,
        "info"
      );
      
      // Synthesize answer voice
      speakText(data.voiceText);
    } catch (err) {
      console.warn("Voice assistant fetch offline or rate-limited, using fallback response", err);
      
      const languageFallbacks: Record<string, any> = {
        "Hindi": {
          voiceText: "नमस्ते! नेटवर्क समस्या या कोटा सीमा के कारण मैं अभी ऑफलाइन हूँ, लेकिन कृपया जैविक खाद और जल संचयन का उपयोग जारी रखें।",
          englishTranslation: "Hello! Due to network limit I am offline, but continue using organic manure and water harvesting.",
          quickTips: ["नमी बनाए रखें", "जैविक खाद का उपयोग करें", "नियमित निरीक्षण करें"]
        },
        "Marathi": {
          voiceText: "नमस्कार! नेटवर्क किंवा कोटा मर्यादेमुळे मी ऑफलाइन आहे. निरोगी पिकांसाठी सेंद्रिय खतांचा वापर करा.",
          englishTranslation: "Hello! Due to network limit I am offline. Please use organic fertilizers for healthy crops.",
          quickTips: ["सेंद्रिय खत वापरा", "पाण्याचा निचरा तपासा", "हवामान निरीक्षण करा"]
        },
        "Telugu": {
          voiceText: "నమస్కారం! నెట్‌వర్క్ పరిమితి కారణంగా నేను ఆఫ్‌లైన్‌లో ఉన్నాను. పంటకు సమతుల్య నీటి పారుదల అందించండి.",
          englishTranslation: "Hello! Offline due to network limit. Provide balanced irrigation to crops.",
          quickTips: ["సరైన నీటి పారుదల", "సేంద్రీయ పద్ధతులు", "కీటకాల నివారణ"]
        },
        "Kannada": {
          voiceText: "ನಮಸ್ಕಾರ! ನೆಟ್‌ವರ್ಕ್ ಸಮಸ್ಯೆ ಕಾರಣ ನಾನು ಆಫ್‌ಲೈನ್‌ನಲ್ಲಿದ್ದೇನೆ. ದಯವಿಟ್ಟು ಸಾವಯವ ಗೊಬ್ಬರ ಬಳಸಿ.",
          englishTranslation: "Hello! Offline due to network. Please use organic fertilizer.",
          quickTips: ["ಸಾವಯವ ಕೃಷಿ", "ಉತ್ತಮ ನೀರಾವರಿ", "ಕೀಟ ನಿಯಂತ್ರಣ"]
        }
      };
      
      const fallback = languageFallbacks[selectedLang] || {
        voiceText: "Namaste! I am currently assisting in offline fallback. Keep tracking soil hydration and pest levels periodically.",
        englishTranslation: "Operating in fallback. Please maintain soil hydration and pest checks.",
        quickTips: ["Monitor Hydration", "Organic Pest Repellents", "Maintain Good Drainage"]
      };

      setVoiceResponse(fallback);
      
      addNotification(
        `Khet-Guru (${selectedLang}) - Offline Mode`,
        `Replied: "${fallback.englishTranslation.substring(0, 45)}..."`,
        "warning"
      );

      speakText(fallback.voiceText);
    } finally {
      setIsProcessing(false);
    }
  };

  const handlePresetClick = (q: typeof PRESET_QUERIES[0]) => {
    setSelectedLang(q.lang);
    setCustomText(q.text);
    triggerVoiceQuery(q.text);
  };

  return (
    <div id="voice-assistant-card" className="bg-white dark:bg-slate-900 rounded-3xl p-6 shadow-sm border border-slate-200 dark:border-slate-700/80 flex flex-col h-full justify-between">
      <div>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className="bg-emerald-50 text-emerald-600 p-2 rounded-xl">
              <Languages className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-display font-semibold text-lg text-slate-800 dark:text-slate-100 leading-tight">
                Voice Assistant
              </h3>
              <p className="text-xs text-slate-400 font-medium">Khet-Guru AI (Kheti Salah)</p>
            </div>
          </div>
          <span className="text-[10px] bg-emerald-50 text-emerald-700 font-bold px-2 py-1 rounded-full uppercase tracking-wider">
            {isOfflineMode ? "Offline Synthesis" : "Live Translation"}
          </span>
        </div>

        {/* Language Selector */}
        <div className="mb-4">
          <label className="text-xs text-slate-500 dark:text-slate-400 font-semibold mb-1 block">Choose Language / भाषा चुनें</label>
          <div className="grid grid-cols-3 gap-1 bg-slate-50 dark:bg-slate-800 p-1 rounded-xl">
            {languages.map((lang) => (
              <button
                key={lang.code}
                id={`lang-btn-${lang.code}`}
                onClick={() => {
                  stopSpeaking();
                  setSelectedLang(lang.code);
                  if (onLanguageChange) onLanguageChange(lang.code);
                }}
                className={`py-1.5 px-1 rounded-lg text-xs font-medium transition-all ${
                  selectedLang === lang.code
                    ? "bg-emerald-600 text-white shadow-xs"
                    : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:bg-slate-800"
                }`}
              >
                {lang.name}
              </button>
            ))}
          </div>
        </div>

        {/* Dynamic Display of Speech Query */}
        <div className="relative bg-slate-50 dark:bg-slate-800 rounded-2xl p-4 min-h-[90px] border border-slate-100 dark:border-slate-800 mb-4">
          <span className="absolute top-2 right-2 text-[10px] text-slate-400 font-mono">SPEECH INPUT</span>
          <div className="text-sm font-medium text-slate-700 dark:text-slate-200">
            {isRecording ? (
              <motion.span
                animate={{ opacity: [0.5, 1, 0.5] }}
                transition={{ repeat: Infinity, duration: 1.5 }}
                className="text-emerald-600 flex items-center gap-2"
              >
                <span className="w-2 h-2 rounded-full bg-red-500 "></span>
                Listening in {selectedLang}... speak crop details
              </motion.span>
            ) : customText ? (
              <span className="text-slate-800 dark:text-slate-100">"{customText}"</span>
            ) : (
              <span className="text-slate-400 italic">Tap the mic and speak, or write your farming query below...</span>
            )}
          </div>
          
          <input
            type="text"
            placeholder="Type farming query manually..."
            value={customText}
            onChange={(e) => setCustomText(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && triggerVoiceQuery(customText)}
            className="w-full mt-3 bg-white dark:bg-slate-900 text-xs border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-1.5 focus:outline-hidden focus:border-emerald-500"
          />
          {speechError && (
            <p className="text-[10px] text-amber-600 font-medium mt-1">
              Mic Status: {speechError}. (Running in simulation fallback mode)
            </p>
          )}
        </div>
      </div>

      {/* Mic Trigger & Animated Voice Soundwave */}
      <div className="flex flex-col items-center justify-center gap-4 py-3">
        {/* Animated sound wave bars */}
        <div className="flex items-end justify-center gap-1.5 h-12 w-full max-w-[200px]">
          {soundBars.map((h, i) => (
            <motion.div
              key={i}
              animate={{ height: h }}
              transition={{ type: "spring", stiffness: 300, damping: 20 }}
              className={`w-1 rounded-full ${
                isRecording ? "bg-red-500" : isSpeaking ? "bg-emerald-600" : "bg-slate-200"
              }`}
            />
          ))}
        </div>

        <div className="flex items-center gap-4">
          {/* Micro Button */}
          <button
            id="voice-mic-btn"
            onClick={handleMicToggle}
            className={`relative p-5 rounded-full shadow-lg transition-all transform hover:scale-105 ${
              isRecording
                ? "bg-red-500 text-white shadow-red-200"
                : "bg-emerald-600 text-white shadow-emerald-200"
            }`}
          >
            {isRecording ? <MicOff className="w-6 h-6" /> : <Mic className="w-6 h-6" />}
            
            {/* Ambient pulsing ring */}
            {isRecording && (
              <span className="absolute inset-0 rounded-full bg-red-500/30 "></span>
            )}
          </button>

          {/* Quick Submit text icon */}
          {customText && !isProcessing && (
            <button
              onClick={() => triggerVoiceQuery(customText)}
              className="bg-emerald-50 text-emerald-700 hover:bg-emerald-100 rounded-xl p-3 transition-colors"
              title="Submit query"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          )}
        </div>
        <p className="text-[10px] text-slate-400 font-semibold text-center mt-1">
          {isRecording ? "TAP AGAIN TO FINISH" : "TAP MIC TO SPEAK CORRESPONDING ADVICE"}
        </p>
      </div>

      {/* AI Voice Output Display */}
      <div className="mt-2">
        <AnimatePresence mode="wait">
          {isProcessing ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex items-center justify-center gap-2 py-4 text-xs text-slate-500 dark:text-slate-400 font-medium bg-slate-50 dark:bg-slate-800 rounded-2xl border border-dashed border-slate-200 dark:border-slate-700"
            >
              <Sparkles className="w-4 h-4 text-emerald-600 " />
              Khet-Guru is thinking...
            </motion.div>
          ) : voiceResponse ? (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-emerald-950 text-white p-4 rounded-2xl relative shadow-md overflow-hidden"
            >
              {/* Voice Read Aloud Toggle at Top Right */}
              <div 
                onClick={isSpeaking ? stopSpeaking : () => speakText(voiceResponse.voiceText)}
                className="absolute top-0 right-0 p-1.5 bg-emerald-800 hover:bg-emerald-700 text-white rounded-bl-xl flex items-center gap-1.5 cursor-pointer transition-colors"
                title={isSpeaking ? "Stop Speaking" : "Read Aloud"}
              >
                {isSpeaking ? (
                  <>
                    <Volume2 className="w-3.5 h-3.5  text-emerald-300 flex-shrink-0" />
                    <span className="text-[9px] font-bold">STOP SPEAKER</span>
                  </>
                ) : (
                  <>
                    <VolumeX className="w-3.5 h-3.5 text-slate-300 flex-shrink-0" />
                    <span className="text-[9px] font-bold font-mono">READ ALOUD</span>
                  </>
                )}
              </div>

              {/* Language Response */}
              <div className="mb-2.5">
                <p className="text-[10px] text-emerald-300 font-mono tracking-wider">KHET-GURU REPLY</p>
                <p className="text-sm font-semibold tracking-wide leading-relaxed text-emerald-50 pr-20">
                  {voiceResponse.voiceText}
                </p>
              </div>

              {/* Translation */}
              <div className="border-t border-emerald-800/80 pt-2 mb-2">
                <p className="text-[9px] text-emerald-400 font-mono">TRANSLATION (ENGLISH)</p>
                <p className="text-xs text-slate-200 italic leading-relaxed">
                  {voiceResponse.englishTranslation}
                </p>
              </div>

              {/* AI Quick Tips */}
              {voiceResponse.quickTips && voiceResponse.quickTips.length > 0 && (
                <div className="bg-emerald-900/50 rounded-xl p-2.5 mt-2">
                  <p className="text-[9px] text-emerald-300 font-bold mb-1.5 uppercase tracking-wider">Quick Action Tips</p>
                  <ul className="space-y-1">
                    {voiceResponse.quickTips.map((tip: string, i: number) => (
                      <li key={i} className="text-[10px] text-emerald-100 flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-400 flex-shrink-0"></span>
                        {tip}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </motion.div>
          ) : (
            /* Helper preset templates */
            <div className="mt-2">
              <span className="text-xs text-slate-500 dark:text-slate-400 font-semibold mb-2 block flex items-center gap-1">
                <HelpCircle className="w-3.5 h-3.5 text-slate-400" /> Or try these common queries:
              </span>
              <div className="space-y-1">
                {PRESET_QUERIES.map((q, idx) => (
                  <button
                    key={idx}
                    id={`preset-query-${idx}`}
                    onClick={() => handlePresetClick(q)}
                    className="w-full text-left p-2 hover:bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-800 rounded-xl transition-all text-xs font-medium text-slate-600 dark:text-slate-300 flex items-center justify-between"
                  >
                    <span className="truncate">"{q.text}"</span>
                    <span className="text-[9px] text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded-sm shrink-0 ml-1">
                      {q.lang}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
