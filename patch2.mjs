import fs from 'fs';
let code = fs.readFileSync('src/components/Dashboard.tsx', 'utf-8');

// Find the rendering logic for the auth screen
const oldForm = `              {!otpSent ? (
                /* Phone submission form */`;

const newForm = `              {onboardingStep === 0 && (
                /* Phone submission form */`;

code = code.replace(oldForm, newForm);

const oldOtpForm = `              ) : (
                /* OTP Verification form */`;
const newOtpForm = `              )}
              {onboardingStep === 1 && (
                /* OTP Verification form */`;
code = code.replace(oldOtpForm, newOtpForm);

const oldEndOfOtp = `                </form>
              )}`;
const newEndOfOtp = `                </form>
              )}
              {onboardingStep === 2 && (
                <form onSubmit={(e) => {
                  e.preventDefault();
                  setIsLoggedIn(true);
                  addNotification("Welcome!", "You are securely logged into your central farming hub.", "info");
                }} className="space-y-4">
                  <div>
                    <label className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block mb-1">Select Language</label>
                    <select value={userLang} onChange={e => setUserLang(e.target.value)} className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs font-semibold focus:outline-none focus:border-emerald-500">
                      <option value="Hindi">हिंदी (Hindi)</option>
                      <option value="English">English</option>
                      <option value="Marathi">मराठी (Marathi)</option>
                      <option value="Punjabi">ਪੰਜਾਬੀ (Punjabi)</option>
                      <option value="Gujarati">ગુજરાતી (Gujarati)</option>
                      <option value="Kannada">ಕನ್ನಡ (Kannada)</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block mb-1">State</label>
                    <select value={userState} onChange={e => { setUserState(e.target.value); setUserCity(Object.keys(GEOGRAPHY_DATA[e.target.value as keyof typeof GEOGRAPHY_DATA].cities)[0]); setUserCrop(GEOGRAPHY_DATA[e.target.value as keyof typeof GEOGRAPHY_DATA].cities[Object.keys(GEOGRAPHY_DATA[e.target.value as keyof typeof GEOGRAPHY_DATA].cities)[0]].crops[0]); }} className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs font-semibold focus:outline-none focus:border-emerald-500">
                      {Object.keys(GEOGRAPHY_DATA).map(state => (
                        <option key={state} value={state}>{state}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block mb-1">City / Region</label>
                    <select value={userCity} onChange={e => { setUserCity(e.target.value); setUserCrop(GEOGRAPHY_DATA[userState as keyof typeof GEOGRAPHY_DATA].cities[e.target.value].crops[0]); }} className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs font-semibold focus:outline-none focus:border-emerald-500">
                      {Object.keys(GEOGRAPHY_DATA[userState as keyof typeof GEOGRAPHY_DATA].cities).map(city => (
                        <option key={city} value={city}>{city}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block mb-1">Primary Crop</label>
                    <select value={userCrop} onChange={e => setUserCrop(e.target.value)} className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs font-semibold focus:outline-none focus:border-emerald-500">
                      {GEOGRAPHY_DATA[userState as keyof typeof GEOGRAPHY_DATA].cities[userCity].crops.map(crop => (
                        <option key={crop} value={crop}>{crop}</option>
                      ))}
                    </select>
                  </div>
                  <button type="submit" className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl transition-all shadow-md flex items-center justify-center gap-1.5 mt-2">
                    Complete Profile <CheckCircle2 className="w-4 h-4 text-emerald-200" />
                  </button>
                </form>
              )}`;
code = code.replace(oldEndOfOtp, newEndOfOtp);

fs.writeFileSync('src/components/Dashboard.tsx', code);
