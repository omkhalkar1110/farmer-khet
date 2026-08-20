import React, { useState, useEffect } from "react";
import { Scale, Sparkles } from "lucide-react";

interface SchemeMatcherProps {
  userState: string;
  userCity: string;
  userCrop: string;
  userLang?: string;
  addNotification: (title: string, msg: string, severity: "info" | "warning" | "alert") => void;
}

export default function SchemeMatcher({
  userState,
  userCity,
  userCrop,
  userLang = "English",
  addNotification
}: SchemeMatcherProps) {
  // --- Government Scheme & Subsidy Matcher State ---
  const [schemeState, setSchemeState] = useState(userState || "Maharashtra");
  const [schemeDistrict, setSchemeDistrict] = useState(userCity || "Pune");
  const [schemeLandholding, setSchemeLandholding] = useState<number>(1.2);
  const [schemeCategory, setSchemeCategory] = useState<string>("Small");
  const [schemeSocialGroup, setSchemeSocialGroup] = useState<string>("General");
  const [schemeCrops, setSchemeCrops] = useState<string[]>([userCrop || "Rice"]);
  const [schemeIncome, setSchemeIncome] = useState<number>(150000);

  const [schemeResults, setSchemeResults] = useState<any>(null);
  const [schemeLoading, setSchemeLoading] = useState<boolean>(false);
  const [trackedApps, setTrackedApps] = useState<any[]>([]);
  const [trackingLoading, setTrackingLoading] = useState<boolean>(false);
  const [schemeActiveTab, setSchemeActiveTab] = useState<"results" | "tracker">("results");

  const fetchTrackedApps = async () => {
    try {
      const res = await fetch("/api/sandbox/scheme-matcher/track");
      const data = await res.json();
      if (data.success) {
        setTrackedApps(data.applications);
      }
    } catch (e) {
      console.error("Error fetching tracked apps", e);
    }
  };

  const matchGovernmentSchemes = async () => {
    setSchemeLoading(true);
    try {
      const response = await fetch("/api/sandbox/scheme-matcher", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          state: schemeState,
          district: schemeDistrict,
          landholding: schemeLandholding,
          farmerCategory: schemeCategory,
          socialCategory: schemeSocialGroup,
          crops: schemeCrops,
          annualIncome: schemeIncome
        })
      });
      const data = await response.json();
      if (data.success) {
        setSchemeResults(data);
        setSchemeActiveTab("results");
        addNotification(
          "Government Schemes",
          `Successfully matched ${data.eligibleSchemes?.length || 0} Government Schemes for your profile!`,
          "info"
        );
      }
    } catch (error) {
      console.error("Error matching schemes", error);
    } finally {
      setSchemeLoading(false);
    }
  };

  const trackScheme = async (schemeName: string, benefitAmount: string) => {
    setTrackingLoading(true);
    try {
      const response = await fetch("/api/sandbox/scheme-matcher/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ schemeName, benefitAmount })
      });
      const data = await response.json();
      if (data.success) {
        addNotification(
          "DBT Tracker",
          `Scheme "${schemeName}" has been successfully added to your DBT application status tracker!`,
          "info"
        );
        fetchTrackedApps();
        setSchemeActiveTab("tracker");
      }
    } catch (error) {
      console.error("Error tracking scheme", error);
    } finally {
      setTrackingLoading(false);
    }
  };

  const updateAppStatus = async (id: string, status: string) => {
    try {
      const response = await fetch("/api/sandbox/scheme-matcher/update-status", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status })
      });
      const data = await response.json();
      if (data.success) {
        addNotification(
          "DBT Verification",
          `Application ${id} status updated to ${status}.`,
          "info"
        );
        fetchTrackedApps();
      }
    } catch (error) {
      console.error("Error updating application status", error);
    }
  };

  const verifyDocStep = async (id: string, docType: string, value: string) => {
    try {
      const response = await fetch("/api/sandbox/scheme-matcher/update-status", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, step: { docType, value } })
      });
      const data = await response.json();
      if (data.success) {
        addNotification(
          "Document Verifier",
          `${docType.toUpperCase()} status set to ${value}.`,
          "info"
        );
        fetchTrackedApps();
      }
    } catch (error) {
      console.error("Error verifying document", error);
    }
  };

  useEffect(() => {
    fetchTrackedApps();
  }, []);

  return (
    <div className="grid lg:grid-cols-12 gap-6 items-stretch">
      {/* Left Column: Form / Questionnaire */}
      <div className="lg:col-span-5 bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-100 dark:border-slate-800 flex flex-col justify-between shadow-sm">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="p-1.5 rounded-lg bg-amber-100 text-amber-700">
              <Scale className="w-4 h-4" />
            </span>
            <h4 className="text-sm font-bold text-slate-800 dark:text-slate-100 uppercase tracking-tight">Government Schemes Profile</h4>
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-normal mb-5">
            Configure your dynamic farming parameters to calculate exact subsidy rates, loan subventions, and matching state schemes.
          </p>

          <div className="space-y-4">
            {/* State & District */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1 block">State</label>
                <input
                  type="text"
                  value={schemeState}
                  onChange={(e) => setSchemeState(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs font-bold focus:outline-hidden text-slate-700 dark:text-slate-200"
                  placeholder="State"
                />
              </div>
              <div>
                <label className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1 block">District / City</label>
                <input
                  type="text"
                  value={schemeDistrict}
                  onChange={(e) => setSchemeDistrict(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs font-bold focus:outline-hidden text-slate-700 dark:text-slate-200"
                  placeholder="District"
                />
              </div>
            </div>

            {/* Landholding and Income */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1 block">Landholding (Ha)</label>
                <input
                  type="number"
                  step="0.1"
                  min="0.1"
                  value={schemeLandholding}
                  onChange={(e) => {
                    const val = parseFloat(e.target.value) || 0.1;
                    setSchemeLandholding(val);
                    // Auto-calculate farmer category
                    if (val < 1.0) setSchemeCategory("Marginal");
                    else if (val <= 2.0) setSchemeCategory("Small");
                    else setSchemeCategory("Large");
                  }}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs font-bold focus:outline-hidden text-slate-700 dark:text-slate-200"
                />
              </div>
              <div>
                <label className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1 block">Annual Income (INR)</label>
                <input
                  type="number"
                  step="10000"
                  min="10000"
                  value={schemeIncome}
                  onChange={(e) => setSchemeIncome(parseInt(e.target.value) || 0)}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs font-bold focus:outline-hidden text-slate-700 dark:text-slate-200"
                />
              </div>
            </div>

            {/* Category Pills & Social Group */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1 block">Farmer Category</label>
                <select
                  value={schemeCategory}
                  onChange={(e) => setSchemeCategory(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-2.5 py-2 text-xs font-bold focus:outline-hidden text-slate-700 dark:text-slate-200 cursor-pointer"
                >
                  <option value="Marginal">Marginal (&lt; 1 Ha)</option>
                  <option value="Small">Small (1-2 Ha)</option>
                  <option value="Large">Large (&gt; 2 Ha)</option>
                </select>
              </div>
              <div>
                <label className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1 block">Social Category</label>
                <select
                  value={schemeSocialGroup}
                  onChange={(e) => setSchemeSocialGroup(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-2.5 py-2 text-xs font-bold focus:outline-hidden text-slate-700 dark:text-slate-200 cursor-pointer"
                >
                  <option value="General">General / OBC</option>
                  <option value="Women">Women Farmer</option>
                  <option value="SC">Scheduled Caste (SC)</option>
                  <option value="ST">Scheduled Tribe (ST)</option>
                </select>
              </div>
            </div>

            {/* Primary Crops Toggle Chips */}
            <div>
              <label className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-2 block">Primary Crops Grown</label>
              <div className="flex flex-wrap gap-1.5">
                {["Rice", "Wheat", "Cotton", "Tomato", "Sugarcane", "Paddy", "Maize"].map((crop) => {
                  const isSelected = schemeCrops.includes(crop);
                  return (
                    <button
                      key={crop}
                      type="button"
                      onClick={() => {
                        if (isSelected) {
                          setSchemeCrops(schemeCrops.filter((c) => c !== crop));
                        } else {
                          setSchemeCrops([...schemeCrops, crop]);
                        }
                      }}
                      className={`px-3 py-1.5 rounded-full text-[10px] font-bold border transition-all cursor-pointer ${
                        isSelected
                          ? "bg-amber-600 border-amber-600 text-white shadow-xs"
                          : "bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:bg-slate-800"
                      }`}
                    >
                      {crop}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        <button
          id="calculate-schemes-btn"
          onClick={matchGovernmentSchemes}
          disabled={schemeLoading}
          className="w-full py-3 bg-amber-600 hover:bg-amber-700 disabled:bg-slate-300 text-white text-xs font-bold rounded-xl transition-all shadow-xs flex items-center justify-center gap-1.5 cursor-pointer mt-6"
        >
          {schemeLoading ? "Analyzing DBT Registries..." : "Match Eligible Schemes & Subsidies"}
        </button>
      </div>

      {/* Right Column: Output Tabs (Results vs. Application Tracker) */}
      <div className="lg:col-span-7 flex flex-col justify-between h-full min-h-[460px]">
        <div>
          {/* Tab Headers */}
          <div className="flex flex-wrap gap-2 border-b border-slate-200 dark:border-slate-700 pb-2 mb-4">
            <button
              onClick={() => setSchemeActiveTab("results")}
              className={`px-4 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                schemeActiveTab === "results"
                  ? "bg-amber-100 text-amber-800"
                  : "text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:text-slate-100"
              }`}
            >
              Matched Subsidies {schemeResults ? `(${schemeResults.eligibleSchemes?.length || 0})` : ""}
            </button>
            <button
              onClick={() => {
                setSchemeActiveTab("tracker");
                fetchTrackedApps();
              }}
              className={`px-4 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                schemeActiveTab === "tracker"
                  ? "bg-amber-100 text-amber-800"
                  : "text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:text-slate-100"
              }`}
            >
              Live DBT Application Tracker
            </button>
          </div>

          {/* TAB 1: RESULTS */}
          {schemeActiveTab === "results" && (
            <div className="space-y-4 h-[600px] overflow-y-auto no-scrollbar pr-1">
              {schemeResults ? (
                <>
                  {/* AI personalized general message */}
                  {schemeResults.aiReport && (
                    <div className="bg-amber-50/70 rounded-2xl p-4 border border-amber-100/50">
                      <div className="flex items-start gap-2">
                        <span className="text-amber-600 font-bold shrink-0 mt-0.5">💡</span>
                        <div>
                          <span className="text-[10px] text-amber-700 font-extrabold uppercase tracking-wider block mb-0.5">Government Policy Advisory</span>
                          <p className="text-xs text-slate-700 dark:text-slate-200 leading-normal font-semibold">
                            {schemeResults.aiReport.summaryMessage}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Schemes Cards List */}
                  <div className="space-y-3">
                    {schemeResults.eligibleSchemes?.map((scheme: any) => (
                      <div key={scheme.code} className="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-200 dark:border-slate-700/60 shadow-xs hover:border-amber-300 transition-all">
                        <div className="flex justify-between items-start gap-2 mb-1.5">
                          <div>
                            <span className="text-[9px] bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-bold px-2 py-0.5 rounded-sm uppercase tracking-tight mr-1.5 inline-block">
                              {scheme.type}
                            </span>
                            <h5 className="text-xs font-extrabold text-slate-800 dark:text-slate-100 inline-block">{scheme.name}</h5>
                          </div>
                          <span className="text-[10px] bg-emerald-50 text-emerald-700 font-extrabold px-2 py-0.5 rounded-sm shrink-0">
                            {scheme.subsidyPct}
                          </span>
                        </div>

                        <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed mb-3">
                          {scheme.description}
                        </p>

                        <div className="bg-emerald-50/50 p-2.5 rounded-xl border border-emerald-100/30 mb-3.5">
                          <span className="text-[9px] text-emerald-800 font-bold uppercase tracking-wider block mb-0.5">Estimated Benefit Offer:</span>
                          <span className="text-xs font-extrabold text-emerald-700 block leading-tight">{scheme.estimatedBenefit}</span>
                          <span className="text-[10px] text-slate-500 dark:text-slate-400 block leading-tight mt-1">Reason: {scheme.eligibilityReason}</span>
                        </div>

                        <div className="flex justify-between items-center pt-2 border-t border-slate-100 dark:border-slate-800">
                          <div className="flex flex-wrap gap-1">
                            {scheme.requiredDocuments?.map((doc: string, dIdx: number) => (
                              <span key={dIdx} className="text-[9px] text-slate-400 font-medium bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-800 px-1.5 py-0.5 rounded-sm">
                                {doc}
                              </span>
                            ))}
                          </div>

                          <button
                            type="button"
                            onClick={() => trackScheme(scheme.name, scheme.estimatedBenefit)}
                            disabled={trackingLoading}
                            className="text-[11px] font-bold text-amber-700 hover:text-amber-800 bg-amber-50 px-3 py-1.5 rounded-lg border border-amber-200 transition-colors flex items-center gap-1 shrink-0 cursor-pointer"
                          >
                            Apply & Track DBT →
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* AI Advisory stacking advice */}
                  {schemeResults.aiReport && (
                    <div className="bg-slate-900 text-white rounded-2xl p-4 shadow-sm">
                      <span className="text-[9px] text-amber-400 font-extrabold uppercase tracking-wider block mb-1">Financial Stacking Recommendation</span>
                      <p className="text-xs text-slate-200 leading-normal">
                        {schemeResults.aiReport.expertFinancialTip}
                      </p>
                    </div>
                  )}
                </>
              ) : (
                <div className="flex flex-col items-center justify-center gap-1.5 py-20 text-center bg-white dark:bg-slate-900 rounded-xl shadow-sm h-full">
                  <Scale className="w-12 h-12 text-slate-300 " />
                  <h5 className="text-xs font-bold text-slate-700 dark:text-slate-200 mt-2">No Profiles Evaluated</h5>
                  <p className="text-xs text-slate-400 max-w-xs">Fill out your farm parameters on the left and tap the match button to fetch dynamic central and state subsidy databases.</p>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: TRACKER */}
          {schemeActiveTab === "tracker" && (
            <div className="space-y-4 h-[600px] overflow-y-auto no-scrollbar pr-1">
              {trackedApps.length > 0 ? (
                <div className="space-y-3.5">
                  {trackedApps.map((appItem) => (
                    <div key={appItem.id} className="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-200 dark:border-slate-700 shadow-xs">
                      <div className="flex justify-between items-center mb-2 pb-1.5 border-b border-slate-100 dark:border-slate-800">
                        <div>
                          <span className="text-[10px] text-slate-400 font-mono block leading-none">{appItem.id}</span>
                          <h5 className="text-xs font-extrabold text-slate-800 dark:text-slate-100 mt-0.5">{appItem.schemeName}</h5>
                        </div>

                        <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full ${
                          appItem.status === "Disbursed"
                            ? "bg-emerald-100 text-emerald-800"
                            : appItem.status === "Verified"
                            ? "bg-blue-100 text-blue-800"
                            : "bg-amber-100 text-amber-800"
                        }`}>
                          {appItem.status}
                        </span>
                      </div>

                      {/* Benefit context */}
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 font-semibold mb-3">
                        Expected Benefit: <span className="text-slate-700 dark:text-slate-200">{appItem.benefitAmount}</span>
                      </p>

                      {/* Document verification steps interactive grid */}
                      <div className="grid grid-cols-3 gap-2 bg-slate-50 dark:bg-slate-800 p-2.5 rounded-xl border border-slate-100 dark:border-slate-800 mb-3 text-center">
                        <div>
                          <span className="text-[9px] text-slate-400 block mb-1 font-bold">Identity Proof</span>
                          <button
                            type="button"
                            disabled={appItem.status === "Disbursed"}
                            onClick={() => verifyDocStep(appItem.id, "identity", appItem.documentVerification.identity === "Verified" ? "Pending" : "Verified")}
                            className={`w-full py-1 rounded text-[10px] font-bold transition-all border cursor-pointer ${
                              appItem.documentVerification.identity === "Verified"
                                ? "bg-emerald-50 border-emerald-200 text-emerald-700"
                                : appItem.documentVerification.identity === "Rejected"
                                ? "bg-rose-50 border-rose-200 text-rose-700"
                                : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:bg-slate-800"
                            }`}
                          >
                            {appItem.documentVerification.identity}
                          </button>
                        </div>
                        <div>
                          <span className="text-[9px] text-slate-400 block mb-1 font-bold">Land Survey</span>
                          <button
                            type="button"
                            disabled={appItem.status === "Disbursed"}
                            onClick={() => verifyDocStep(appItem.id, "landHolding", appItem.documentVerification.landHolding === "Verified" ? "Pending" : "Verified")}
                            className={`w-full py-1 rounded text-[10px] font-bold transition-all border cursor-pointer ${
                              appItem.documentVerification.landHolding === "Verified"
                                ? "bg-emerald-50 border-emerald-200 text-emerald-700"
                                : appItem.documentVerification.landHolding === "Rejected"
                                ? "bg-rose-50 border-rose-200 text-rose-700"
                                : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:bg-slate-800"
                            }`}
                          >
                            {appItem.documentVerification.landHolding}
                          </button>
                        </div>
                        <div>
                          <span className="text-[9px] text-slate-400 block mb-1 font-bold">Bank Account</span>
                          <button
                            type="button"
                            disabled={appItem.status === "Disbursed"}
                            onClick={() => verifyDocStep(appItem.id, "bankDetails", appItem.documentVerification.bankDetails === "Verified" ? "Pending" : "Verified")}
                            className={`w-full py-1 rounded text-[10px] font-bold transition-all border cursor-pointer ${
                              appItem.documentVerification.bankDetails === "Verified"
                                ? "bg-emerald-50 border-emerald-200 text-emerald-700"
                                : appItem.documentVerification.bankDetails === "Rejected"
                                ? "bg-rose-50 border-rose-200 text-rose-700"
                                : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:bg-slate-800"
                            }`}
                          >
                            {appItem.documentVerification.bankDetails}
                          </button>
                        </div>
                      </div>

                      {/* Application State Stepper Actions */}
                      <div className="flex justify-between items-center mt-2.5 pt-2 border-t border-slate-100 dark:border-slate-800">
                        <span className="text-[10px] text-slate-400 font-medium">Last Sync: {appItem.updatedAt}</span>
                        
                        {appItem.status === "Pending" && (
                          <button
                            type="button"
                            onClick={() => updateAppStatus(appItem.id, "Verified")}
                            className="text-[10px] bg-slate-900 text-white font-bold px-3 py-1.5 rounded-lg hover:bg-slate-800 transition-all cursor-pointer"
                          >
                            Approve Documents
                          </button>
                        )}
                        
                        {appItem.status === "Verified" && (
                          <button
                            type="button"
                            onClick={() => updateAppStatus(appItem.id, "Disbursed")}
                            className="text-[10px] bg-emerald-600 text-white font-bold px-3 py-1.5 rounded-lg hover:bg-emerald-700 transition-all cursor-pointer"
                          >
                            Release DBT Grant (Disburse)
                          </button>
                        )}

                        {appItem.status === "Disbursed" && appItem.dbtReference && (
                          <span className="text-[10px] font-mono text-emerald-700 bg-emerald-50 border border-emerald-200/50 px-2 py-1 rounded">
                            TXN ID: {appItem.dbtReference}
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center gap-1.5 py-20 text-center bg-white dark:bg-slate-900 rounded-xl shadow-sm h-full">
                  <Scale className="w-12 h-12 text-slate-300" />
                  <h5 className="text-xs font-bold text-slate-700 dark:text-slate-200 mt-2">No Tracked Applications</h5>
                  <p className="text-xs text-slate-400 max-w-xs">Run the matcher and tap "Apply & Track DBT" on any matched scheme cards to initiate simulated DBT tracking steps.</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
