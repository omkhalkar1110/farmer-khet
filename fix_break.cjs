const fs = require('fs');
let lines = fs.readFileSync('src/components/Dashboard.tsx', 'utf8').split('\n');

// Find the line where my wrong replacement started (it started immediately after </div></div> of the phone input)
// Looking at the broken code, line 322 is `</div>`, line 323 is empty.
// Line 325 is `<button` from my replacement.
let topHalf = lines.slice(0, 324).join('\n'); // Up to line 324

// The bottom half is everything after my injected code, specifically starting from the `className="w-full py-1.5 bg-red-50 hover:bg-red-100`... wait.
// Let's just find the index of the `Log Out Session` line.
let logoutIndex = lines.findIndex(l => l.includes('Log Out Session'));
let bottomIndex = logoutIndex - 2; // the `className` line and the `<LogOut>` line are before it.

let bottomHalf = lines.slice(bottomIndex).join('\n');

const missingCode = `
                  <button
                    type="submit"
                    disabled={phoneNumber.length !== 10 || !userName || authLoading}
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
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen w-full bg-[#F2F4F2] dark:bg-slate-900 font-sans selection:bg-emerald-200">
      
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
            className={\`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition-all cursor-pointer \${
              activeTab === "briefing"
                ? "bg-emerald-600 text-white shadow-md shadow-emerald-900/30"
                : "text-slate-400 hover:bg-slate-800 hover:text-slate-200"
            }\`}
          >
            <CloudRain className="w-4 h-4" />
            <span>{getTranslation(userLang, "dailyBriefing")}</span>
          </button>

          <button
            onClick={() => setActiveTab("doctor")}
            className={\`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition-all cursor-pointer \${
              activeTab === "doctor"
                ? "bg-emerald-600 text-white shadow-md shadow-emerald-900/30"
                : "text-slate-400 hover:bg-slate-800 hover:text-slate-200"
            }\`}
          >
            <ShieldAlert className="w-4 h-4" />
            <span>{getTranslation(userLang, "aiCropDoctor")}</span>
          </button>

          <button
            onClick={() => setActiveTab("schemes")}
            className={\`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition-all cursor-pointer \${
              activeTab === "schemes"
                ? "bg-emerald-600 text-white shadow-md shadow-emerald-900/30"
                : "text-slate-400 hover:bg-slate-800 hover:text-slate-200"
            }\`}
          >
            <Scale className="w-4 h-4" />
            <span>Schemes</span>
          </button>

          <button
            onClick={() => setActiveTab("health")}
            className={\`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition-all cursor-pointer \${
              activeTab === "health"
                ? "bg-emerald-600 text-white shadow-md shadow-emerald-900/30"
                : "text-slate-400 hover:bg-slate-800 hover:text-slate-200"
            }\`}
          >
            <Activity className="w-4 h-4" />
            <span>{getTranslation(userLang, "farmHealth")}</span>
          </button>

          <button
            onClick={() => setActiveTab("sandbox")}
            className={\`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition-all cursor-pointer \${
              activeTab === "sandbox"
                ? "bg-emerald-600 text-white shadow-md shadow-emerald-900/30"
                : "text-slate-400 hover:bg-slate-800 hover:text-slate-200"
            }\`}
          >
            <Cpu className="w-4 h-4" />
            <span>{getTranslation(userLang, "advancedTools")}</span>
          </button>
          <button
            onClick={() => setActiveTab("settings")}
            className={\`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition-all cursor-pointer \${
              activeTab === "settings"
                ? "bg-emerald-600 text-white shadow-md shadow-emerald-900/30"
                : "text-slate-400 hover:bg-slate-800 hover:text-slate-200"
            }\`}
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
          className={\`flex flex-col items-center gap-1 py-1 px-2 rounded-xl transition-all cursor-pointer min-w-[50px] \${
            activeTab === "briefing" ? "text-emerald-600 font-extrabold" : "text-slate-400"
          }\`}
        >
          <CloudRain className="w-5 h-5 shrink-0" />
          <span className="text-[9px] font-extrabold tracking-tight whitespace-nowrap">Daily</span>
        </button>

        <button
          onClick={() => setActiveTab("doctor")}
          className={\`flex flex-col items-center gap-1 py-1 px-2 rounded-xl transition-all cursor-pointer min-w-[50px] \${
            activeTab === "doctor" ? "text-emerald-600 font-extrabold" : "text-slate-400"
          }\`}
        >
          <ShieldAlert className="w-5 h-5 shrink-0" />
          <span className="text-[9px] font-extrabold tracking-tight whitespace-nowrap">AI</span>
        </button>

        {/* Highlighted Schemes Button */}
        <div className="relative -top-5">
          <button
            onClick={() => setActiveTab("schemes")}
            className={\`flex flex-col items-center justify-center w-14 h-14 rounded-full shadow-lg border-[3px] border-white dark:border-slate-900 transition-all cursor-pointer \${
              activeTab === "schemes" 
                ? "bg-emerald-600 text-white shadow-emerald-600/30" 
                : "bg-emerald-50 text-emerald-600 dark:bg-slate-800 dark:text-emerald-400"
            }\`}
          >
            <Scale className="w-6 h-6 shrink-0" />
          </button>
          <span className={\`absolute -bottom-4 left-1/2 -translate-x-1/2 text-[9px] font-extrabold tracking-tight whitespace-nowrap \${activeTab === "schemes" ? "text-emerald-600" : "text-slate-400"}\`}>
            Schemes
          </span>
        </div>

        <button
          onClick={() => setActiveTab("health")}
          className={\`flex flex-col items-center gap-1 py-1 px-2 rounded-xl transition-all cursor-pointer min-w-[50px] \${
            activeTab === "health" ? "text-emerald-600 font-extrabold" : "text-slate-400"
          }\`}
        >
          <Activity className="w-5 h-5 shrink-0" />
          <span className="text-[9px] font-extrabold tracking-tight whitespace-nowrap">Satellite</span>
        </button>

        <button
          onClick={() => setActiveTab("sandbox")}
          className={\`flex flex-col items-center gap-1 py-1 px-2 rounded-xl transition-all cursor-pointer min-w-[50px] \${
            activeTab === "sandbox" ? "text-emerald-600 font-extrabold" : "text-slate-400"
          }\`}
        >
          <Cpu className="w-5 h-5 shrink-0" />
          <span className="text-[9px] font-extrabold tracking-tight whitespace-nowrap">Advanced</span>
        </button>
      </nav>

      {/* MAIN PAGE CONTAINER WITH SIDEBAR OFFSET */}
      <div className="flex-1 md:pl-64 flex flex-col min-h-screen">
        
        {/* STICKY TOP HEADER */}
        <header className="sticky top-0 bg-white/90 dark:bg-slate-900/90 border-b border-slate-200/80 dark:border-slate-700/80 px-4 md:px-6 py-3.5 flex items-center justify-between gap-4 shadow-xs z-30">
          
          {/* Active Tab Title / Context */}
          <div className="flex items-center gap-2">
            <div className="md:hidden bg-emerald-600 p-1.5 rounded-lg text-white">
              <Sprout className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm md:text-base font-extrabold text-slate-800 dark:text-slate-100 tracking-tight leading-tight capitalize">
                {activeTab === "briefing" && \`🌾 \${getTranslation(userLang, "dailyBriefing")}\`}
                {activeTab === "doctor" && \`🩺 \${getTranslation(userLang, "aiCropDoctor")}\`}
                {activeTab === "health" && \`📡 \${getTranslation(userLang, "farmHealth")}\`}
                {activeTab === "sandbox" && \`🔬 \${getTranslation(userLang, "advancedTools")}\`}
                {activeTab === "schemes" && \`⚖️ Schemes\`}
                {activeTab === "settings" && \`⚙️ Settings\`}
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
              className={\`flex items-center gap-1 px-3 py-1.5 rounded-full text-[10px] font-extrabold transition-all border cursor-pointer \${
                isOfflineMode
                  ? "bg-amber-500 text-white border-amber-400 shadow-xs"
                  : "bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-200 shadow-xs"
              }\`}
              title="Toggle Rural Standby Offline Simulation"
            >
              <div className={\`w-1.5 h-1.5 rounded-full \${isOfflineMode ? "bg-white" : "bg-emerald-500"}\`}></div>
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
                <ChevronDown className={\`w-3.5 h-3.5 text-slate-400 transition-transform \${isProfileDropdownOpen ? "rotate-180" : ""}\`} />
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
`;

fs.writeFileSync('src/components/Dashboard.tsx', topHalf + '\n' + missingCode + '\n' + bottomHalf);
