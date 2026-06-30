import React, { useState, useEffect } from "react";
import { Smile, CheckCircle, Activity } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import appLogo from "./assets/images/app_logo_1782859702783.jpg";

// Sub-components
import SoundscapeMixer from "./components/SoundscapeMixer";
import BreathingGuide from "./components/BreathingGuide";
import WelcomeScreen from "./components/WelcomeScreen";
import StressProfilerForm from "./components/StressProfilerForm";
import GroundingGuideView from "./components/GroundingGuideView";
import StressReliefHistory from "./components/StressReliefHistory";

// Types
import { GroundingGuide, StressLog } from "./types";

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

  // Load previous logs and user details from localStorage on mount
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

  const enterSanctuary = () => {
    setShowWelcome(false);
    if (userName && role === "Professional") {
      setRole(userName);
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
        <WelcomeScreen
          userName={userName}
          setUserName={setUserName}
          userEmail={userEmail}
          setUserEmail={setUserEmail}
          welcomeStep={welcomeStep}
          setWelcomeStep={setWelcomeStep}
          onEnterSanctuary={enterSanctuary}
        />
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
                <img
                  src={appLogo}
                  alt="Workplace Calm Companion Logo"
                  className="w-12 h-12 rounded-2xl object-cover border border-emerald-500/20 shadow-sm shadow-emerald-500/10"
                  referrerPolicy="no-referrer"
                />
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
              <StressProfilerForm
                role={role}
                setRole={setRole}
                trigger={trigger}
                setTrigger={setTrigger}
                customTrigger={customTrigger}
                setCustomTrigger={setCustomTrigger}
                moodLevel={moodLevel}
                setMoodLevel={setMoodLevel}
                isLoading={isLoading}
                onSubmit={generateGroundingProtocol}
              />

              {/* Somatic Recovery Package View */}
              <GroundingGuideView
                isLoading={isLoading}
                apiError={apiError}
                groundingGuide={groundingGuide}
                trigger={trigger}
                customTrigger={customTrigger}
                onRetry={generateGroundingProtocol}
                completedSomaticSteps={completedSomaticSteps}
                onToggleSomaticStep={toggleSomaticStep}
                completedMicroBreak={completedMicroBreak}
                onToggleMicroBreak={toggleMicroBreak}
                currentSessionActive={currentSessionActive}
                moodAfter={moodAfter}
                setMoodAfter={setMoodAfter}
                sessionNotes={sessionNotes}
                setSessionNotes={setSessionNotes}
                onFinalizeSession={finalizeSession}
              />

            </section>

            {/* RIGHT COLUMN: Somatic Breathing Coach & Soundscapes Mixer & Logs (5 cols) */}
            <section id="column-coaches" className="lg:col-span-5 flex flex-col gap-6">
              
              {/* Somatic Breathing Coach widget */}
              <BreathingGuide onSessionComplete={handleBreathingCompleted} />

              {/* Soundscapes Mixer widget */}
              <SoundscapeMixer />

              {/* History Log Ledger */}
              <StressReliefHistory
                logs={logs}
                onClearAllLogs={clearAllLogs}
                onDeleteLog={deleteLog}
              />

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
