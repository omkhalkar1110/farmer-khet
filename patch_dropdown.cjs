const fs = require('fs');
let code = fs.readFileSync('src/components/Dashboard.tsx', 'utf8');

const settingsBtn = `
                          <button
                            onClick={() => {
                              setIsProfileDropdownOpen(false);
                              setActiveTab("settings");
                            }}
                            className="w-full py-1.5 mb-2 bg-slate-50 hover:bg-slate-100 border border-slate-200 dark:bg-slate-800 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1"
                          >
                            <Settings className="w-3.5 h-3.5" />
                            Settings & Preferences
                          </button>
                          <button
                            onClick={() => {
                              setIsProfileDropdownOpen(false);
                              setIsLoggedIn(false);
                            }}`;

code = code.replace(/<button[\s\S]*?onClick=\{\(\) => \{\s*setIsProfileDropdownOpen\(false\);\s*setIsLoggedIn\(false\);\s*\}\}/, settingsBtn);
fs.writeFileSync('src/components/Dashboard.tsx', code);
