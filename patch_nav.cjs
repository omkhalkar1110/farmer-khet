const fs = require('fs');
let code = fs.readFileSync('src/components/Dashboard.tsx', 'utf8');

const navCode = `          {/* MOBILE BOTTOM NAVIGATION BAR */}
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
          </nav>`;

code = code.replace(/\{\/\* MOBILE BOTTOM NAVIGATION BAR \*\/\}[\s\S]*?<\/nav>/, navCode);

fs.writeFileSync('src/components/Dashboard.tsx', code);
