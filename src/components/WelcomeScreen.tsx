import React from "react";
import { Smile, Sparkles, ArrowRight } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import appLogo from "../assets/images/app_logo_1782859702783.jpg";

interface WelcomeScreenProps {
  userName: string;
  setUserName: (name: string) => void;
  userEmail: string;
  setUserEmail: (email: string) => void;
  welcomeStep: number;
  setWelcomeStep: (step: number) => void;
  onEnterSanctuary: () => void;
}

export default function WelcomeScreen({
  userName,
  setUserName,
  userEmail,
  setUserEmail,
  welcomeStep,
  setWelcomeStep,
  onEnterSanctuary,
}: WelcomeScreenProps) {
  return (
    <motion.div
      key="welcome-screen-root"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4 }}
      className="min-h-screen bg-neutral-950 text-neutral-100 flex flex-col justify-between p-6 md:p-12 font-sans relative overflow-hidden selection:bg-emerald-500/20 selection:text-emerald-300"
    >
      {/* Subtle animated background light/auroras */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-emerald-500/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute top-1/3 left-1/4 w-[300px] h-[300px] bg-indigo-500/10 rounded-full blur-[100px] pointer-events-none" />

      {/* Header */}
      <header className="z-10 max-w-5xl w-full mx-auto flex items-center gap-3">
        <img
          src={appLogo}
          alt="Workplace Calm Companion Logo"
          className="w-8 h-8 rounded-xl object-cover border border-emerald-500/20 shadow-sm shadow-emerald-500/10"
          referrerPolicy="no-referrer"
        />
        <span className="text-xs font-bold uppercase tracking-widest text-emerald-400">
          Workplace Calm Companion
        </span>
      </header>

      {/* Content area */}
      <div className="z-10 max-w-xl mx-auto w-full py-12 flex-1 flex flex-col justify-center">
        <AnimatePresence mode="wait">
          {welcomeStep === 0 && (
            <motion.div
              key="step-splash"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.35 }}
              className="space-y-6 text-center sm:text-left"
            >
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold">
                <Sparkles className="w-3.5 h-3.5" />
                <span>A Somatic Haven for Professionals</span>
              </div>
              
              <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight leading-none text-white">
                Welcome to a place where you can...
              </h1>
              
              <p className="text-neutral-400 text-base sm:text-lg leading-relaxed">
                ...dissolve immediate workplace anxiety, tune your cognitive state with Solfeggio soundscapes, and reclaim control of your nervous system in under two minutes.
              </p>

              <div className="pt-4 flex justify-center sm:justify-start">
                <button
                  id="welcome-begin-btn"
                  onClick={() => setWelcomeStep(1)}
                  className="group px-6 py-3.5 bg-emerald-500 text-neutral-950 rounded-2xl font-bold text-sm shadow-lg shadow-emerald-500/10 hover:bg-emerald-400 hover:shadow-emerald-500/20 active:scale-[0.98] transition-all flex items-center gap-2 cursor-pointer"
                >
                  <span>Begin Your Journey</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                </button>
              </div>
            </motion.div>
          )}

          {welcomeStep === 1 && (
            <motion.div
              key="step-name-input"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.35 }}
              className="space-y-6"
            >
              <div className="space-y-2">
                <h2 className="text-3xl font-extrabold tracking-tight text-white">
                  Who is pausing with us today?
                </h2>
                <p className="text-neutral-400 text-sm leading-relaxed">
                  Enter your name or professional email so we can personalize your somatic reset experience.
                </p>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (userName.trim()) {
                    localStorage.setItem("workplace-stress-username", userName.trim());
                    if (userEmail.trim()) {
                      localStorage.setItem("workplace-stress-useremail", userEmail.trim());
                    }
                    setWelcomeStep(2);
                  }
                }}
                className="space-y-4"
              >
                <div>
                  <label htmlFor="welcome-name-input" className="block text-xs font-semibold text-neutral-400 uppercase tracking-widest mb-2">
                    Your Name / Alias
                  </label>
                  <input
                    id="welcome-name-input"
                    type="text"
                    required
                    value={userName}
                    onChange={(e) => setUserName(e.target.value)}
                    placeholder="e.g. Alex"
                    className="w-full px-5 py-3.5 bg-neutral-900 border border-neutral-800 rounded-2xl text-white placeholder-neutral-600 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-sm"
                  />
                </div>

                <div>
                  <label htmlFor="welcome-email-input" className="block text-xs font-semibold text-neutral-400 uppercase tracking-widest mb-2">
                    Work Email <span className="text-neutral-500">(Optional)</span>
                  </label>
                  <input
                    id="welcome-email-input"
                    type="email"
                    value={userEmail}
                    onChange={(e) => setUserEmail(e.target.value)}
                    placeholder="e.g. alex@company.com"
                    className="w-full px-5 py-3.5 bg-neutral-900 border border-neutral-800 rounded-2xl text-white placeholder-neutral-600 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-sm"
                  />
                </div>

                <div className="pt-4 flex gap-3">
                  <button
                    id="welcome-back-btn"
                    type="button"
                    onClick={() => setWelcomeStep(0)}
                    className="px-5 py-3.5 bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 rounded-2xl text-sm font-semibold text-neutral-300 transition-all cursor-pointer"
                  >
                    Back
                  </button>
                  <button
                    id="welcome-continue-btn"
                    type="submit"
                    disabled={!userName.trim()}
                    className="flex-1 py-3.5 bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 disabled:cursor-not-allowed text-neutral-950 rounded-2xl text-sm font-bold shadow-lg shadow-emerald-500/10 transition-all cursor-pointer"
                  >
                    Continue
                  </button>
                </div>
              </form>
            </motion.div>
          )}

          {welcomeStep === 2 && (
            <motion.div
              key="step-greet"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.35 }}
              className="space-y-6 text-center"
            >
              <div className="w-20 h-20 mx-auto">
                <img
                  src={appLogo}
                  alt="Workplace Calm Companion Emblem"
                  className="w-full h-full rounded-2xl object-cover border border-emerald-500/30 shadow-lg shadow-emerald-500/10"
                  referrerPolicy="no-referrer"
                />
              </div>

              <div className="space-y-2">
                <h2 className="text-4xl font-extrabold tracking-tight text-white">
                  Welcome, {userName}.
                </h2>
                <p className="text-neutral-400 text-sm max-w-sm mx-auto leading-relaxed">
                  We have prepared custom physical desensitizations, Solfeggio resonant soundscapes, and interactive breathing loops for you.
                </p>
              </div>

              <div className="bg-neutral-900/50 p-4 rounded-2xl border border-neutral-800 text-xs text-neutral-400 max-w-sm mx-auto space-y-1 text-left">
                <span className="font-bold text-neutral-200 block mb-1">Your Sanctuary Rules:</span>
                <p>• Breathe slowly with the light prompt.</p>
                <p>• Tune frequencies to match your stress trigger.</p>
                <p>• Squeeze and release muscles when guided.</p>
              </div>

              <div className="pt-4">
                <button
                  id="welcome-enter-btn"
                  onClick={onEnterSanctuary}
                  className="w-full max-w-sm px-6 py-3.5 bg-emerald-500 hover:bg-emerald-400 text-neutral-950 font-bold text-sm rounded-2xl shadow-lg shadow-emerald-500/10 transition-all cursor-pointer"
                >
                  Enter Workplace Sanctuary
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Footer */}
      <footer className="z-10 text-center text-xs text-neutral-600 max-w-5xl w-full mx-auto">
        Private local workspace. Your state resides safely on your device.
      </footer>
    </motion.div>
  );
}
