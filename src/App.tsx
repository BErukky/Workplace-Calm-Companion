import React, { useState, useEffect } from "react";
import SoundscapeMixer from "./components/SoundscapeMixer";
import BreathingGuide from "./components/BreathingGuide";
import { GroundingGuide, StressLog } from "./types";
import { 
  Sparkles, 
  Flame, 
  Smile, 
  Briefcase, 
  BookOpen, 
  AlertCircle, 
  CheckCircle, 
  History, 
  Trash2, 
  HeartHandshake, 
  Activity,
  ArrowRight,
  RefreshCw,
  Award,
  PenTool
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

const STRESS_TRIGGERS = [
  "Tight Deadlines & Pressure",
  "Difficult Colleague/Client Conversation",
  "Information Overload & Backlogs",
  "Fear of Failure / Imposter Syndrome",
  "Upcoming Public Presentation",
  "Endless Back-to-Back Meetings",
  "Custom"
];

export default function App() {
  // Input states
  const [role, setRole] = useState("Professional");
  const [trigger, setTrigger] = useState("Tight Deadlines & Pressure");
  const [customTrigger, setCustomTrigger] = useState("");
  const [moodLevel, setMoodLevel] = useState(5);

  // Grounding state
  const [groundingGuide, setGroundingGuide] = useState<GroundingGuide | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  // Step completions for current grounding guide
  const [completedSomaticSteps, setCompletedSomaticSteps] = useState<boolean[]>([false, false, false]);
  const [completedMicroBreak, setCompletedMicroBreak] = useState(false);

  // Session Logging
  const [logs, setLogs] = useState<StressLog[]>([]);
  const [currentSessionActive, setCurrentSessionActive] = useState(false);
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [moodAfter, setMoodAfter] = useState<number>(3);
  const [sessionNotes, setSessionNotes] = useState("");
  const [breathingCompletedInSession, setBreathingCompletedInSession] = useState(false);

  // Welcome page states
  const [showWelcome, setShowWelcome] = useState(true);
  const [welcomeStep, setWelcomeStep] = useState(0); // 0: Splash, 1: Name Input, 2: Greet Welcome
  const [userName, setUserName] = useState("");
  const [userEmail, setUserEmail] = useState("");

  // Load previous logs from localStorage on mount
  useEffect(() => {
    const savedLogs = localStorage.getItem("workplace-stress-logs");
    if (savedLogs) {
      try {
        setLogs(JSON.parse(savedLogs));
      } catch (e) {
        console.error("Error reading saved logs", e);
      }
    }

    const savedName = localStorage.getItem("workplace-stress-username");
    if (savedName) {
      setUserName(savedName);
    }
    const savedEmail = localStorage.getItem("workplace-stress-useremail");
    if (savedEmail) {
      setUserEmail(savedEmail);
    }
  }, []);

  const saveLogsToStorage = (updatedLogs: StressLog[]) => {
    setLogs(updatedLogs);
    localStorage.setItem("workplace-stress-logs", JSON.stringify(updatedLogs));
  };

  // Generate customized grounding guide from Express backend
  const generateGroundingProtocol = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setApiError(null);
    setGroundingGuide(null);
    setCompletedSomaticSteps([false, false, false]);
    setCompletedMicroBreak(false);

    try {
      const response = await fetch("/api/stress-relief", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          role,
          trigger,
          customTrigger,
          moodLevel
        })
      });

      if (!response.ok) {
        throw new Error("Failed to receive response from therapist engine.");
      }

      const data: GroundingGuide = await response.json();
      setGroundingGuide(data);

      // Initialize a stress session log entry
      const newLogId = Math.random().toString(36).substring(7);
      const newLog: StressLog = {
        id: newLogId,
        timestamp: new Date().toISOString(),
        moodBefore: moodLevel,
        moodAfter: null,
        role,
        trigger: trigger === "Custom" ? customTrigger : trigger,
        completedBreathing: false,
        completedGrounding: false,
        notes: ""
      };

      saveLogsToStorage([newLog, ...logs]);
      setActiveSessionId(newLogId);
      setCurrentSessionActive(true);
      // Start post-mood suggestion slightly lower than before
      setMoodAfter(Math.max(1, moodLevel - 2));

    } catch (err: any) {
      console.error(err);
      setApiError(err.message || "An unexpected error occurred while communicating with the AI server.");
    } finally {
      setIsLoading(false);
    }
  };

  // Handle ticking off somatic tasks
  const toggleSomaticStep = (idx: number) => {
    const next = [...completedSomaticSteps];
    next[idx] = !next[idx];
    setCompletedSomaticSteps(next);

    // If all tasks completed, update current log
    const allSomaticDone = next.every(v => v === true);
    if (allSomaticDone && completedMicroBreak && activeSessionId) {
      updateActiveLogProgress(true, breathingCompletedInSession);
    }
  };

  const toggleMicroBreak = () => {
    const nextVal = !completedMicroBreak;
    setCompletedMicroBreak(nextVal);

    const allSomaticDone = completedSomaticSteps.every(v => v === true);
    if (allSomaticDone && nextVal && activeSessionId) {
      updateActiveLogProgress(true, breathingCompletedInSession);
    }
  };

  // Set breathing completed when user finishes 4 cycles
  const handleBreathingCompleted = () => {
    setBreathingCompletedInSession(true);
    if (activeSessionId) {
      const allSomaticDone = completedSomaticSteps.every(v => v === true);
      updateActiveLogProgress(allSomaticDone && completedMicroBreak, true);
    }
  };

  const updateActiveLogProgress = (groundingCompleted: boolean, breathCompleted: boolean) => {
    const updated = logs.map(log => {
      if (log.id === activeSessionId) {
        return {
          ...log,
          completedGrounding: groundingCompleted,
          completedBreathing: breathCompleted
        };
      }
      return log;
    });
    saveLogsToStorage(updated);
  };

  // Close active recovery session and log outcome
  const finalizeSession = () => {
    if (!activeSessionId) return;

    const allSomaticDone = completedSomaticSteps.every(v => v === true);
    const groundingCompleted = allSomaticDone && completedMicroBreak;

    const updated = logs.map(log => {
      if (log.id === activeSessionId) {
        return {
          ...log,
          moodAfter,
          completedGrounding: groundingCompleted,
          completedBreathing: breathingCompletedInSession,
          notes: sessionNotes.trim() || undefined
        };
      }
      return log;
    });

    saveLogsToStorage(updated);
    setCurrentSessionActive(false);
    setActiveSessionId(null);
    setSessionNotes("");
    setBreathingCompletedInSession(false);
  };

  const deleteLog = (id: string) => {
    const filtered = logs.filter(l => l.id !== id);
    saveLogsToStorage(filtered);
    if (activeSessionId === id) {
      setCurrentSessionActive(false);
      setActiveSessionId(null);
    }
  };

  const clearAllLogs = () => {
    if (confirm("Are you sure you want to clear your stress relief history?")) {
      saveLogsToStorage([]);
      setCurrentSessionActive(false);
      setActiveSessionId(null);
    }
  };

  // Calculate high-level stats
  const totalCompletedResets = logs.filter(l => l.moodAfter !== null).length;
  const averageMoodReduction = logs.reduce((acc, curr) => {
    if (curr.moodAfter !== null) {
      return acc + (curr.moodBefore - curr.moodAfter);
    }
    return acc;
  }, 0);
  const avgReductionText = totalCompletedResets > 0 
    ? (averageMoodReduction / totalCompletedResets).toFixed(1) 
    : "0";

  return (
    <AnimatePresence mode="wait">
      {showWelcome ? (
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
          <header className="z-10 max-w-5xl w-full mx-auto flex items-center gap-2">
            <div className="p-2 bg-emerald-500 text-neutral-950 rounded-xl">
              <Smile className="w-5 h-5" />
            </div>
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
                  <div className="w-16 h-16 bg-emerald-500/15 text-emerald-400 rounded-3xl flex items-center justify-center mx-auto border border-emerald-500/20">
                    <Smile className="w-8 h-8" />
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
                      onClick={() => {
                        setShowWelcome(false);
                        if (userName && role === "Professional") {
                          setRole(userName);
                        }
                      }}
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
      ) : (
        <motion.div
          key="main-dashboard-root"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.4 }}
          id="app-root-container"
          className="min-h-screen bg-neutral-50 text-neutral-800 font-sans flex flex-col selection:bg-emerald-100 selection:text-emerald-900"
        >
      
      {/* Header */}
      <header id="app-header" className="bg-white border-b border-neutral-150/80 sticky top-0 z-50 py-4 px-6 shadow-xs">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div id="app-icon-bubble" className="p-2.5 bg-emerald-500 text-white rounded-2xl shadow-sm shadow-emerald-100">
              <Smile className="w-6 h-6" />
            </div>
            <div>
              <h1 id="app-heading-title" className="text-xl font-extrabold text-neutral-900 tracking-tight">
                Workplace Calm Companion
              </h1>
              <p className="text-xs text-neutral-500 font-medium">
                Vagal regulatory procedural audio & AI grounding protocols
              </p>
            </div>
          </div>

          {/* Quick Metrics */}
          <div className="flex items-center gap-4 text-xs font-medium">
            <div className="bg-emerald-50 border border-emerald-100/80 text-emerald-800 px-3 py-1.5 rounded-full flex items-center gap-1.5">
              <CheckCircle className="w-3.5 h-3.5 text-emerald-600" />
              <span>{totalCompletedResets} Resets Logged</span>
            </div>
            {totalCompletedResets > 0 && (
              <div className="bg-teal-50 border border-teal-100/80 text-teal-800 px-3 py-1.5 rounded-full flex items-center gap-1.5">
                <Activity className="w-3.5 h-3.5 text-teal-600" />
                <span>Avg. Calm Gain: +{avgReductionText} points</span>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Content Layout */}
      <main id="app-main-content" className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* LEFT COLUMN: Input Form & Active Grounding Protocols (7 cols) */}
        <section id="column-grounding-generator" className="lg:col-span-7 flex flex-col gap-6">
          
          {/* Stress Profiler Form */}
          <div id="stress-profiler-card" className="bg-white rounded-3xl p-6 shadow-sm border border-neutral-100">
            <div className="flex items-center gap-2 mb-4">
              <div className="p-1.5 bg-neutral-100 rounded-xl text-neutral-700">
                <Briefcase className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-neutral-900">Nervous System Profile</h2>
                <p className="text-xs text-neutral-500">Provide context so the AI somatic guide can optimize your reset.</p>
              </div>
            </div>

            <form onSubmit={generateGroundingProtocol} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Role */}
                <div>
                  <label htmlFor="role-input" className="block text-xs font-semibold text-neutral-600 uppercase tracking-wider mb-1.5">
                    Your Occupation/Role
                  </label>
                  <input
                    id="role-input"
                    type="text"
                    required
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    placeholder="e.g. ICU Nurse, Manager, DevOps Engineer"
                    className="w-full px-4 py-2.5 rounded-xl border border-neutral-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                  />
                </div>

                {/* Primary Stress Trigger */}
                <div>
                  <label htmlFor="trigger-select" className="block text-xs font-semibold text-neutral-600 uppercase tracking-wider mb-1.5">
                    Current Stress Trigger
                  </label>
                  <select
                    id="trigger-select"
                    value={trigger}
                    onChange={(e) => setTrigger(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-neutral-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 bg-white"
                  >
                    {STRESS_TRIGGERS.map(t => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Custom Trigger Input */}
              {trigger === "Custom" && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="overflow-hidden"
                >
                  <label htmlFor="custom-trigger-input" className="block text-xs font-semibold text-neutral-600 uppercase tracking-wider mb-1.5">
                    Describe your stressor (short description)
                  </label>
                  <input
                    id="custom-trigger-input"
                    type="text"
                    required
                    value={customTrigger}
                    onChange={(e) => setCustomTrigger(e.target.value)}
                    placeholder="e.g. Just got an aggressive Slack message about our launch"
                    className="w-full px-4 py-2.5 rounded-xl border border-neutral-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                  />
                </motion.div>
              )}

              {/* Stress Intensity Slider */}
              <div className="bg-neutral-50 p-4 rounded-2xl border border-neutral-100">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-semibold text-neutral-600 uppercase tracking-wider">
                    Current Anxiety/Stress Level
                  </span>
                  <span className="text-xs font-bold text-neutral-800 flex items-center gap-1 bg-white px-2 py-0.5 rounded-md border border-neutral-100">
                    <Flame className={`w-3.5 h-3.5 ${moodLevel >= 8 ? "text-red-500 animate-pulse" : moodLevel >= 5 ? "text-amber-500" : "text-emerald-500"}`} />
                    {moodLevel}/10 — {moodLevel >= 8 ? "Severe (Panic/Flight)" : moodLevel >= 5 ? "Moderate Pressure" : "Low Tension"}
                  </span>
                </div>
                
                <input
                  id="mood-intensity-slider"
                  type="range"
                  min="1"
                  max="10"
                  step="1"
                  value={moodLevel}
                  onChange={(e) => setMoodLevel(parseInt(e.target.value))}
                  className="w-full accent-emerald-600 h-1.5 bg-neutral-200 rounded-lg cursor-pointer"
                />
                
                <div className="flex justify-between text-[10px] text-neutral-400 mt-1 font-mono">
                  <span>1: Calm Focus</span>
                  <span>5: Tense</span>
                  <span>10: Extreme Crisis</span>
                </div>
              </div>

              {/* Action Button */}
              <button
                id="generate-protocol-btn"
                type="submit"
                disabled={isLoading}
                className="w-full py-3 bg-neutral-900 hover:bg-neutral-800 disabled:bg-neutral-300 text-white font-semibold rounded-2xl flex items-center justify-center gap-2 transition-all shadow-md shadow-neutral-100"
              >
                {isLoading ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    Assembling Somatic Reset Plan...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    Generate Grounding Protocol
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Somatic Recovery Package View */}
          <div id="grounding-results-container" className="flex-1">
            <AnimatePresence mode="wait">
              {isLoading ? (
                <motion.div
                  key="loading-skeleton"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="bg-white rounded-3xl p-8 shadow-sm border border-neutral-100 flex flex-col items-center justify-center text-center h-80 space-y-4"
                >
                  <div className="relative">
                    <div className="w-12 h-12 rounded-full border-4 border-emerald-100 border-t-emerald-600 animate-spin" />
                    <Smile className="w-6 h-6 text-emerald-600 absolute inset-0 m-auto animate-pulse" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-neutral-800">Compiling Neuro-Coping Matrix</h3>
                    <p className="text-xs text-neutral-500 max-w-xs mx-auto mt-1">
                      Generating tailored somatic responses and desk micro-breaks targeting: <span className="font-semibold">"{trigger === "Custom" ? customTrigger : trigger}"</span>.
                    </p>
                  </div>
                </motion.div>
              ) : apiError ? (
                <motion.div
                  key="error-box"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="bg-red-50 border border-red-100 text-red-800 p-6 rounded-3xl"
                >
                  <div className="flex items-start gap-3">
                    <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
                    <div>
                      <h3 className="font-bold text-red-950 text-sm">Therapist Connection Timeout</h3>
                      <p className="text-xs text-red-700 mt-1">{apiError}</p>
                      <button
                        onClick={generateGroundingProtocol}
                        className="mt-3 text-xs font-semibold bg-red-100 hover:bg-red-200 text-red-800 px-3 py-1.5 rounded-lg transition-all"
                      >
                        Try Again
                      </button>
                    </div>
                  </div>
                </motion.div>
              ) : groundingGuide ? (
                <motion.div
                  key="grounding-guide-content"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  className="bg-white rounded-3xl p-6 shadow-sm border border-neutral-100 space-y-6"
                >
                  
                  {/* Validation Badge */}
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-semibold uppercase tracking-wider bg-emerald-100 text-emerald-800 px-2.5 py-1 rounded-full">
                      ACTIVE GROUNDING ACTION PLAN
                    </span>
                    {groundingGuide.isMock && (
                      <span className="text-[10px] font-medium text-amber-700 bg-amber-50 px-2.5 py-1 rounded-full flex items-center gap-1">
                        ⚠️ Local Fallback (API Key Offline)
                      </span>
                    )}
                  </div>

                  {/* Reframing Block */}
                  <div className="bg-emerald-50/50 p-5 rounded-2xl border border-emerald-100/50 relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-3 text-emerald-200 pointer-events-none">
                      <HeartHandshake className="w-12 h-12" />
                    </div>
                    <h3 className="text-sm font-semibold text-emerald-950 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                      Somatic Insight & Support
                    </h3>
                    <p className="text-sm text-emerald-900 leading-relaxed font-serif">
                      "{groundingGuide.mindfulReframing}"
                    </p>
                  </div>

                  {/* Gentle Affirmation */}
                  <div className="py-2 px-4 border-l-4 border-amber-400 bg-amber-50/30 rounded-r-xl">
                    <span className="text-[10px] font-bold text-amber-800 block uppercase tracking-wide">
                      Grounding Mantra
                    </span>
                    <p className="text-sm italic font-medium text-neutral-800 mt-0.5">
                      "{groundingGuide.affirmation}"
                    </p>
                  </div>

                  {/* Somatic Release Steps */}
                  <div>
                    <h3 className="text-xs font-semibold text-neutral-500 uppercase tracking-wider mb-3">
                      Somatic Desensitization Steps (Tick off to complete)
                    </h3>
                    <div className="space-y-2.5">
                      {groundingGuide.somaticRelease.map((step, idx) => (
                        <button
                          key={idx}
                          id={`somatic-step-toggle-${idx}`}
                          onClick={() => toggleSomaticStep(idx)}
                          className={`w-full text-left p-3.5 rounded-xl border transition-all flex items-start gap-3 ${
                            completedSomaticSteps[idx]
                              ? "bg-neutral-50 border-neutral-150 text-neutral-400 line-through"
                              : "bg-white hover:bg-neutral-50 border-neutral-100 text-neutral-800 shadow-xs"
                          }`}
                        >
                          <div className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 mt-0.5 ${
                            completedSomaticSteps[idx]
                              ? "bg-emerald-500 border-emerald-600 text-white"
                              : "border-neutral-300 bg-white"
                          }`}>
                            {completedSomaticSteps[idx] && <CheckCircle className="w-4.5 h-4.5 fill-current text-white" />}
                          </div>
                          <span className="text-sm leading-snug">{step}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Micro Break Action */}
                  <div className="bg-teal-50/50 p-4 rounded-2xl border border-teal-100/50">
                    <div className="flex items-start gap-3">
                      <div className="p-2 bg-teal-500 text-white rounded-xl shrink-0">
                        <BookOpen className="w-4 h-4" />
                      </div>
                      <div>
                        <h4 className="text-sm font-bold text-teal-950">2-Minute Sensory Micro-Break</h4>
                        <p className="text-xs text-teal-900 mt-1 leading-relaxed">
                          {groundingGuide.microBreakAction}
                        </p>
                        <button
                          id="micro-break-done-btn"
                          onClick={toggleMicroBreak}
                          className={`mt-3 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all border flex items-center gap-1.5 ${
                            completedMicroBreak
                              ? "bg-teal-600 text-white border-teal-700"
                              : "bg-white text-teal-800 border-teal-200 hover:bg-teal-50"
                          }`}
                        >
                          {completedMicroBreak ? (
                            <>
                              <CheckCircle className="w-3.5 h-3.5 fill-current" />
                              Micro-Break Completed
                            </>
                          ) : (
                            <>
                              <span>Finish Break</span>
                              <ArrowRight className="w-3 h-3" />
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Recovery Session Progress and Completion */}
                  {currentSessionActive && (
                    <div className="pt-4 border-t border-neutral-100 bg-neutral-50 p-4 rounded-2xl">
                      <div className="flex items-center justify-between mb-4">
                        <div>
                          <h4 className="text-sm font-bold text-neutral-800">Track Current Recovery</h4>
                          <p className="text-[11px] text-neutral-500">Log your anxiety reduction to update your streak dashboard.</p>
                        </div>
                        <span className="text-[11px] font-mono bg-neutral-200 text-neutral-700 px-2 py-0.5 rounded">
                          Active Session
                        </span>
                      </div>

                      {/* Log Outcome Form */}
                      <div className="space-y-4">
                        {/* Anxiety Level after exercises */}
                        <div>
                          <label className="block text-xs font-semibold text-neutral-600 mb-1.5">
                            How do you feel NOW? (Stress level after: {moodAfter}/10)
                          </label>
                          <input
                            id="mood-after-slider"
                            type="range"
                            min="1"
                            max="10"
                            step="1"
                            value={moodAfter}
                            onChange={(e) => setMoodAfter(parseInt(e.target.value))}
                            className="w-full accent-emerald-500 h-1.5 bg-neutral-200 rounded-lg cursor-pointer"
                          />
                          <div className="flex justify-between text-[9px] text-neutral-400 mt-0.5 font-mono">
                            <span>1: Deep Calm</span>
                            <span>5: Modest Stress</span>
                            <span>10: No Improvement</span>
                          </div>
                        </div>

                        {/* Reflections/Notes */}
                        <div>
                          <label htmlFor="session-notes-input" className="block text-xs font-semibold text-neutral-600 mb-1 flex items-center gap-1">
                            <PenTool className="w-3.5 h-3.5 text-neutral-400" />
                            Reflections or release words (optional)
                          </label>
                          <textarea
                            id="session-notes-input"
                            rows={2}
                            value={sessionNotes}
                            onChange={(e) => setSessionNotes(e.target.value)}
                            placeholder="Type a word or two about what came up or was released..."
                            className="w-full px-3 py-2 rounded-xl border border-neutral-250 text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500"
                          />
                        </div>

                        {/* Complete Button */}
                        <button
                          id="finalize-session-btn"
                          onClick={finalizeSession}
                          className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl transition-all shadow-sm"
                        >
                          Complete Recovery Cycle & Save Log
                        </button>
                      </div>
                    </div>
                  )}

                </motion.div>
              ) : (
                <motion.div
                  key="no-guide-prompt"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="bg-neutral-100 rounded-3xl p-8 border-2 border-dashed border-neutral-200 flex flex-col justify-between"
                >
                  <div className="text-center space-y-3 py-4">
                    <div className="p-3 bg-white text-neutral-400 rounded-2xl shadow-xs inline-block">
                      <Sparkles className="w-6 h-6 text-emerald-500" />
                    </div>
                    <div>
                      <h3 className="font-bold text-neutral-800">What is a Grounding Protocol?</h3>
                      <p className="text-xs text-neutral-500 max-w-sm mx-auto mt-1 leading-relaxed">
                        A <strong>grounding protocol</strong> is a scientifically proven therapeutic practice designed to bring your mind and body back to the present moment when experiencing high anxiety, intense stress, or panic. 
                      </p>
                      <p className="text-xs text-neutral-500 max-w-sm mx-auto mt-2 leading-relaxed">
                        It works by interrupting the sympathetic nervous system's <strong>"fight-or-flight"</strong> loop using physical (somatic) exercises, sensory shifts, and focused awareness to trigger the vagus nerve and promote active relaxation.
                      </p>
                    </div>
                  </div>

                  <div className="bg-white p-4 rounded-2xl border border-neutral-200/60 mt-4 text-xs text-neutral-600 text-left">
                    <p className="font-semibold text-neutral-800 mb-1">How to use this tool:</p>
                    <ol className="list-decimal list-inside space-y-1">
                      <li>Enter your current occupation & direct stress trigger above.</li>
                      <li>Click <strong>"Generate Grounding Protocol"</strong> to receive a tailored 2-minute reset.</li>
                      <li>Engage the somatic desensitization steps and mark them as complete.</li>
                    </ol>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

        </section>

        {/* RIGHT COLUMN: Somatic Breathing Coach & Soundscapes Mixer & Logs (5 cols) */}
        <section id="column-coaches" className="lg:col-span-5 flex flex-col gap-6">
          
          {/* Somatic Breathing Coach widget */}
          <BreathingGuide onSessionComplete={handleBreathingCompleted} />

          {/* Soundscapes Mixer widget */}
          <SoundscapeMixer />

          {/* History Log Ledger */}
          <div id="history-log-card" className="bg-white rounded-3xl p-6 shadow-sm border border-neutral-100 flex flex-col h-96">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="p-1.5 bg-neutral-100 rounded-xl text-neutral-700">
                  <History className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-neutral-900">Stress Relief History</h3>
                  <p className="text-[10px] text-neutral-400">Your historical vagal regulation sessions.</p>
                </div>
              </div>

              {logs.length > 0 && (
                <button
                  id="clear-logs-btn"
                  onClick={clearAllLogs}
                  className="text-[10px] text-red-500 hover:text-red-600 font-semibold flex items-center gap-1"
                  title="Clear all local stress relief history"
                >
                  <Trash2 className="w-3 h-3" />
                  Clear All
                </button>
              )}
            </div>

            {/* List container */}
            <div className="flex-1 overflow-y-auto space-y-3 pr-1">
              <AnimatePresence initial={false}>
                {logs.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-center text-neutral-400 py-12">
                    <History className="w-8 h-8 opacity-30 mb-2" />
                    <p className="text-xs">No entries found.</p>
                    <p className="text-[10px] text-neutral-400 max-w-[200px] mt-1">Log stress level reduction values as you run cycles.</p>
                  </div>
                ) : (
                  logs.map((log) => {
                    const diff = log.moodAfter !== null ? log.moodBefore - log.moodAfter : null;
                    const date = new Date(log.timestamp).toLocaleDateString(undefined, {
                      month: "short",
                      day: "numeric",
                      hour: "2-digit",
                      minute: "2-digit"
                    });

                    return (
                      <motion.div
                        key={log.id}
                        initial={{ opacity: 0, y: 5 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        className="bg-neutral-50 p-3 rounded-2xl border border-neutral-150 relative"
                      >
                        {/* Delete button */}
                        <button
                          id={`delete-log-btn-${log.id}`}
                          onClick={() => deleteLog(log.id)}
                          className="absolute top-2 right-2 p-1 text-neutral-300 hover:text-red-500 transition-all rounded-md"
                          title="Delete entry"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>

                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-mono text-neutral-400">{date}</span>
                          <span className="text-[10px] bg-neutral-200 text-neutral-700 px-2 py-0.5 rounded-full font-medium truncate max-w-[150px]">
                            {log.role}
                          </span>
                        </div>

                        <p className="text-xs font-semibold text-neutral-800 mt-1 truncate pr-6">
                          Trigger: {log.trigger}
                        </p>

                        <div className="flex flex-wrap gap-2 mt-2 items-center justify-between">
                          <div className="flex gap-1.5 text-[10px]">
                            {log.completedBreathing && (
                              <span className="bg-emerald-100 text-emerald-800 px-1.5 py-0.5 rounded-md font-semibold">
                                ✓ Breathing Complete
                              </span>
                            )}
                            {log.completedGrounding && (
                              <span className="bg-amber-100 text-amber-800 px-1.5 py-0.5 rounded-md font-semibold">
                                ✓ Grounding Complete
                              </span>
                            )}
                          </div>

                          {/* Calm Delta indicator */}
                          <div className="text-xs font-bold text-neutral-700">
                            {log.moodAfter !== null ? (
                              <span className={`px-2 py-0.5 rounded-full flex items-center gap-1 ${
                                diff && diff > 0 ? "bg-emerald-100 text-emerald-800" : "bg-neutral-200 text-neutral-700"
                              }`}>
                                <Award className="w-3 h-3 text-emerald-600" />
                                {log.moodBefore} → {log.moodAfter} ({diff && diff > 0 ? `-${diff} Calm` : "No Delta"})
                              </span>
                            ) : (
                              <span className="text-[9px] bg-amber-50 text-amber-700 px-1.5 py-0.5 rounded border border-amber-150 animate-pulse">
                                Incomplete
                              </span>
                            )}
                          </div>
                        </div>

                        {log.notes && (
                          <div className="mt-2 bg-white/70 p-1.5 rounded-lg border border-neutral-150/50 text-[11px] text-neutral-600 italic">
                            "{log.notes}"
                          </div>
                        )}
                      </motion.div>
                    );
                  })
                )}
              </AnimatePresence>
            </div>
          </div>

        </section>

      </main>

      {/* Page Footer */}
      <footer id="app-footer" className="bg-white border-t border-neutral-150 py-6 px-6 text-center text-xs text-neutral-400 mt-12">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <p>© 2026 Workplace Stress Relief Companion. Engineered with therapeutic-grade clinical design patterns.</p>
          <div className="flex gap-4">
            <span className="text-[10px] uppercase font-mono bg-neutral-100 text-neutral-500 px-2 py-0.5 rounded">
              Secure Local Persistence
            </span>
            <span className="text-[10px] uppercase font-mono bg-neutral-100 text-neutral-500 px-2 py-0.5 rounded">
              Therapeutic Procedural Waveforms
            </span>
          </div>
        </div>
      </footer>

        </motion.div>
      )}
    </AnimatePresence>
  );
}
