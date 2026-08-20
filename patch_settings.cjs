const fs = require('fs');
let code = fs.readFileSync('src/components/Dashboard.tsx', 'utf8');

const newSettingsContent = `
                  {activeTab === "settings" && (
                    <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200/80">
                      <h3 className="font-display font-semibold text-lg text-slate-800 leading-tight mb-4">
                        Settings
                      </h3>
                      <div className="space-y-4 max-w-lg">
                        
                        {/* Logout Option */}
                        <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 flex items-center justify-between">
                           <div>
                              <h4 className="text-sm font-bold text-slate-800">Account Session</h4>
                              <p className="text-xs text-slate-500 mt-1">Log out of your current session</p>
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
                        <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 flex items-center justify-between">
                           <div>
                              <h4 className="text-sm font-bold text-slate-800">Language</h4>
                              <p className="text-xs text-slate-500 mt-1">Select your preferred language</p>
                           </div>
                           <select
                              value={userLang}
                              onChange={(e) => setUserLang(e.target.value)}
                              className="bg-white border border-slate-200 rounded-xl py-2 px-3 text-xs font-bold focus:outline-none focus:border-emerald-500 text-slate-700 cursor-pointer shadow-sm"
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
                        <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 flex items-center justify-between">
                           <div>
                              <h4 className="text-sm font-bold text-slate-800">Appearance</h4>
                              <p className="text-xs text-slate-500 mt-1">Toggle light or dark theme</p>
                           </div>
                           <div className="flex bg-slate-200/50 p-1 rounded-xl">
                              <button className="px-3 py-1.5 rounded-lg text-xs font-bold bg-white text-slate-800 shadow-sm">
                                Light
                              </button>
                              <button className="px-3 py-1.5 rounded-lg text-xs font-bold text-slate-500 hover:text-slate-700">
                                Dark
                              </button>
                           </div>
                        </div>

                        {/* Provide Feedback */}
                        <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 flex items-center justify-between">
                           <div>
                              <h4 className="text-sm font-bold text-slate-800">Provide Feedback</h4>
                              <p className="text-xs text-slate-500 mt-1">Share your thoughts on the platform</p>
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
`;

code = code.replace(/\{activeTab === "settings" && \([\s\S]*?\{\/\* More settings can be added here \*\/\}\n\s*<\/div>\n\s*<\/div>\n\s*\)\}/, newSettingsContent.trim());

fs.writeFileSync('src/components/Dashboard.tsx', code);
