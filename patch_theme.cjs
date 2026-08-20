const fs = require('fs');
let code = fs.readFileSync('src/components/Dashboard.tsx', 'utf8');

if (!code.includes('const [theme, setTheme] = useState')) {
  code = code.replace(
    /const \[isOfflineMode, setIsOfflineMode\] = useState\(\(\) => localStorage\.getItem\("isOfflineMode"\) === "true"\);/,
    'const [isOfflineMode, setIsOfflineMode] = useState(() => localStorage.getItem("isOfflineMode") === "true");\n  const [theme, setTheme] = useState(() => localStorage.getItem("theme") || "light");\n\n  useEffect(() => {\n    localStorage.setItem("theme", theme);\n    if (theme === "dark") {\n      document.documentElement.classList.add("dark");\n    } else {\n      document.documentElement.classList.remove("dark");\n    }\n  }, [theme]);'
  );
}

// Update the theme toggle UI
code = code.replace(
  /\{\/\* Appearance Option \*\/\}[\s\S]*?\{\/\* Provide Feedback \*\/\}/,
  `{/* Appearance Option */}
                        <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 flex items-center justify-between">
                           <div>
                              <h4 className="text-sm font-bold text-slate-800">Appearance</h4>
                              <p className="text-xs text-slate-500 mt-1">Toggle light or dark theme</p>
                           </div>
                           <div className="flex bg-slate-200/50 p-1 rounded-xl">
                              <button 
                                onClick={() => setTheme("light")}
                                className={\`px-3 py-1.5 rounded-lg text-xs font-bold transition-all shadow-sm \${theme === "light" ? "bg-white text-slate-800" : "text-slate-500 hover:text-slate-700"}\`}
                              >
                                Light
                              </button>
                              <button 
                                onClick={() => setTheme("dark")}
                                className={\`px-3 py-1.5 rounded-lg text-xs font-bold transition-all shadow-sm \${theme === "dark" ? "bg-white text-slate-800" : "text-slate-500 hover:text-slate-700"}\`}
                              >
                                Dark
                              </button>
                           </div>
                        </div>

                        {/* Provide Feedback */}`
);

fs.writeFileSync('src/components/Dashboard.tsx', code);
