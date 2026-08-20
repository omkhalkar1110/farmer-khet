import React, { useState, useEffect } from "react";
import { X, Send, Heart, MessageSquare, Star } from "lucide-react";

interface FeedbackSurveyProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function FeedbackSurvey({ isOpen, onClose }: FeedbackSurveyProps) {
  const [step, setStep] = useState(0); // 0 = welcome/questions, 1 = success
  const [answers, setAnswers] = useState<Record<string, any>>({});
  
  const [hoveredStar, setHoveredStar] = useState(0);

  useEffect(() => {
    if (isOpen) {
      setStep(0);
      setAnswers({});
      setHoveredStar(0);
    }
  }, [isOpen]);


  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!answers.rating) return;
    localStorage.setItem("feedback_survey_completed", "true");
    setStep(1);
    setTimeout(() => {
      onClose();
    }, 2000);
  };

  const handleClose = () => {
    localStorage.setItem("feedback_survey_dismissed", "true");
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="absolute inset-0" onClick={handleClose} />
      <div className="relative bg-white dark:bg-slate-900 w-full max-w-lg rounded-2xl shadow-xl overflow-hidden animate-in zoom-in-95 duration-200">
        <button
          onClick={handleClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 dark:text-slate-300 transition-colors z-10 cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {step === 0 ? (
          <form onSubmit={handleSubmit} className="p-6 md:p-8">
            <div className="flex items-center gap-3 mb-6">
              <div className="bg-emerald-100 p-2.5 rounded-xl text-emerald-600">
                <MessageSquare className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-xl font-extrabold text-slate-800 dark:text-slate-100 leading-tight">We value your feedback!</h2>
                <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">Help us improve your smart agronomy experience.</p>
              </div>
            </div>

            <div className="space-y-6">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-3">1. What will you rate the app?</label>
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setAnswers({ ...answers, rating: star })}
                      onMouseEnter={() => setHoveredStar(star)}
                      onMouseLeave={() => setHoveredStar(0)}
                      className="p-1 cursor-pointer transition-transform hover:scale-110"
                    >
                      <Star
                        className={`w-8 h-8 transition-colors ${
                          (hoveredStar || answers.rating) >= star
                            ? "fill-amber-400 text-amber-400"
                            : "text-slate-200"
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              {answers.rating && answers.rating <= 4 ? (
                <div className="animate-in fade-in slide-in-from-top-2 duration-300">
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-2">2. What should we improved?</label>
                  <textarea
                    placeholder="Tell us what you'd like to see improved..."
                    rows={3}
                    required
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl py-2.5 px-3 text-sm font-medium focus:outline-none focus:border-emerald-500 text-slate-800 dark:text-slate-100 resize-none"
                    value={answers.suggestions || ""}
                    onChange={(e) => setAnswers({ ...answers, suggestions: e.target.value })}
                  ></textarea>
                </div>
              ) : null}
            </div>

            <div className="mt-8">
              <button
                type="submit"
                disabled={!answers.rating}
                className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold text-sm rounded-xl transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer"
              >
                Submit Feedback
                <Send className="w-4 h-4" />
              </button>
            </div>
          </form>
        ) : (
          <div className="p-10 text-center flex flex-col items-center justify-center min-h-[300px]">
            <div className="bg-emerald-100 p-4 rounded-full text-emerald-600 mb-4">
              <Heart className="w-8 h-8 fill-current" />
            </div>
            <h3 className="text-xl font-extrabold text-slate-800 dark:text-slate-100 mb-2">Thank You!</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 font-medium max-w-[250px] mx-auto">
              Your feedback helps us make the platform better for farmers everywhere.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
