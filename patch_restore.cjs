const fs = require('fs');
let code = fs.readFileSync('src/components/Dashboard.tsx', 'utf8');
const lines = code.split('\n');

// Find end of phone input </div>
const phoneEndIndex = lines.findIndex((l, i) => i > 310 && l.includes('</div>') && lines[i+1].includes('</div>'));

// The top half is everything up to the </div></div> of the phone input.
let topHalf = lines.slice(0, phoneEndIndex + 2).join('\n');

// Find the sidebar starting index
const sidebarIndex = lines.findIndex(l => l.includes('SIDEBAR (DESKTOP)'));

let bottomHalf = lines.slice(sidebarIndex - 1).join('\n'); // Start from `{/* SIDEBAR` ... actually start from `      {/* SIDEBAR`

const replacement = `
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
                        value={otp}
                        onChange={(e) => setOtp(e.target.value.replace(/\\D/g, ""))}
                        className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl py-2 px-3 pl-10 text-xs font-semibold focus:outline-hidden focus:border-emerald-500 text-slate-800 dark:text-slate-100 tracking-[0.5em] text-center"
                      />
                    </div>
                  </div>
                  <button
                    type="submit"
                    disabled={otp.length !== 4 || authLoading}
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
`;

fs.writeFileSync('src/components/Dashboard.tsx', topHalf + '\n' + replacement + '\n' + bottomHalf);
