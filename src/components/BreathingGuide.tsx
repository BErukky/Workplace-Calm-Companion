import { useState, useEffect, useRef } from "react";
import { synth } from "../utils/synthesizer";
import { Play, Square, Volume2, VolumeX, Heart, Wind, HelpCircle } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { BreathingPattern } from "../types";

const BREATHING_PATTERNS: BreathingPattern[] = [
  {
    name: "Box Breathing",
    inhale: 4,
    hold1: 4,
    exhale: 4,
    hold2: 4,
    description: "Used by elite performers and emergency responders to reset under intense pressure.",
    benefit: "Rapidly regulates fight-or-flight triggers and centers focus."
  },
  {
    name: "4-7-8 Deep Relaxation",
    inhale: 4,
    hold1: 7,
    exhale: 8,
    hold2: 0,
    description: "Developed by integrative health experts to calm an over-stimulated mind.",
    benefit: "Powerful natural tranquilizer for the nervous system."
  },
  {
    name: "Coherent Flow",
    inhale: 5,
    hold1: 0,
    exhale: 5,
    hold2: 0,
    description: "An equal ratio breathing pattern designed to align heart rhythm and lung capacity.",
    benefit: "Improves heart rate variability (HRV) and blood pressure."
  }
];

interface BreathingGuideProps {
  onSessionComplete: () => void;
}

export default function BreathingGuide({ onSessionComplete }: BreathingGuideProps) {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [isActive, setIsActive] = useState(false);
  const [currentPhase, setCurrentPhase] = useState<"inhale" | "hold" | "exhale" | "hold2">("inhale");
  const [timeLeft, setTimeLeft] = useState(4);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [totalCycles, setTotalCycles] = useState(0);

  const pattern = BREATHING_PATTERNS[selectedIdx];
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Stop breathing audio synth on unmount
  useEffect(() => {
    return () => {
      stopSession();
    };
  }, []);

  // Handle phase changes and trigger audio modulations
  useEffect(() => {
    if (!isActive) return;

    if (soundEnabled) {
      synth.init();
      synth.startBreathingSynth();

      // Map our internal state to the synth phases:
      // "inhale" -> "inhale"
      // "exhale" -> "exhale"
      // "hold" or "hold2" -> "hold"
      const synthPhase = currentPhase === "inhale" ? "inhale" : currentPhase === "exhale" ? "exhale" : "hold";
      const duration = currentPhase === "inhale" ? pattern.inhale : currentPhase === "exhale" ? pattern.exhale : (currentPhase === "hold" ? pattern.hold1 : pattern.hold2);
      
      if (duration > 0) {
        synth.modulateBreath(synthPhase, duration);
      }
    } else {
      synth.stopBreathingSynth();
    }
  }, [currentPhase, isActive, soundEnabled, selectedIdx]);

  // Main breathing loop timer
  useEffect(() => {
    if (!isActive) return;

    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          // Move to next breathing phase
          let nextPhase: typeof currentPhase = "inhale";
          let nextTime = 0;

          if (currentPhase === "inhale") {
            if (pattern.hold1 > 0) {
              nextPhase = "hold";
              nextTime = pattern.hold1;
            } else {
              nextPhase = "exhale";
              nextTime = pattern.exhale;
            }
          } else if (currentPhase === "hold") {
            nextPhase = "exhale";
            nextTime = pattern.exhale;
          } else if (currentPhase === "exhale") {
            if (pattern.hold2 > 0) {
              nextPhase = "hold2";
              nextTime = pattern.hold2;
            } else {
              nextPhase = "inhale";
              nextTime = pattern.inhale;
              setTotalCycles((c) => c + 1);
            }
          } else if (currentPhase === "hold2") {
            nextPhase = "inhale";
            nextTime = pattern.inhale;
            setTotalCycles((c) => c + 1);
          }

          setCurrentPhase(nextPhase);
          return nextTime;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isActive, currentPhase, pattern]);

  // Track completed session triggers
  useEffect(() => {
    if (totalCycles >= 4) {
      onSessionComplete();
      // Reset counter to allow logging another, but keep playing if they wish
    }
  }, [totalCycles]);

  const startSession = () => {
    setIsActive(true);
    setCurrentPhase("inhale");
    setTimeLeft(pattern.inhale);
    setTotalCycles(0);
    if (soundEnabled) {
      synth.init();
      synth.startBreathingSynth();
      synth.modulateBreath("inhale", pattern.inhale);
    }
  };

  const stopSession = () => {
    setIsActive(false);
    synth.stopBreathingSynth();
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setTimeLeft(pattern.inhale);
    setCurrentPhase("inhale");
  };

  const selectPattern = (idx: number) => {
    setSelectedIdx(idx);
    if (isActive) {
      stopSession();
    }
  };

  // Helper values for visual sizing
  const getCircleScale = () => {
    if (!isActive) return 1.0;
    switch (currentPhase) {
      case "inhale":
        // Circle growing from 1.0 to 1.8
        const elapsed = pattern.inhale - timeLeft;
        return 1.0 + (elapsed / pattern.inhale) * 0.8;
      case "hold":
        return 1.8;
      case "exhale":
        // Circle shrinking from 1.8 to 1.0
        return 1.0 + (timeLeft / pattern.exhale) * 0.8;
      case "hold2":
        return 1.0;
      default:
        return 1.0;
    }
  };

  const getPhaseColor = () => {
    switch (currentPhase) {
      case "inhale": return "bg-emerald-500 text-emerald-950";
      case "hold": return "bg-sky-500 text-sky-950";
      case "exhale": return "bg-indigo-500 text-indigo-950";
      case "hold2": return "bg-violet-500 text-violet-950";
    }
  };

  const getInstruction = () => {
    if (!isActive) return "Tap Start to begin";
    switch (currentPhase) {
      case "inhale": return "Breathe in through your nose";
      case "hold": return "Suspend your breath softly";
      case "exhale": return "Sigh out slowly through your mouth";
      case "hold2": return "Keep empty and hold";
    }
  };

  return (
    <div id="breathing-guide-card" className="bg-white rounded-3xl p-6 shadow-sm border border-neutral-100 flex flex-col h-full justify-between">
      <div>
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 id="breathing-title" className="text-xl font-bold text-neutral-800 tracking-tight flex items-center gap-2">
              <Wind className="w-5 h-5 text-emerald-600" />
              Somatic Breathing Coach
            </h2>
            <p className="text-xs text-neutral-500 mt-1">
              Modulate your heartbeat and switch your vagal tone immediately.
            </p>
          </div>

          <button
            id="breathing-audio-toggle"
            onClick={() => setSoundEnabled(!soundEnabled)}
            className={`w-9 h-9 rounded-full flex items-center justify-center transition-all ${
              soundEnabled ? "bg-emerald-50 text-emerald-600" : "bg-neutral-100 text-neutral-400"
            }`}
            title={soundEnabled ? "Mute breath audio" : "Enable breath audio"}
          >
            {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>
        </div>

        {/* Pattern Selectors */}
        <div className="grid grid-cols-3 gap-2 mb-6">
          {BREATHING_PATTERNS.map((p, idx) => (
            <button
              key={p.name}
              id={`pattern-btn-${idx}`}
              onClick={() => selectPattern(idx)}
              className={`p-2.5 rounded-xl text-center transition-all border ${
                selectedIdx === idx
                  ? "bg-emerald-50 border-emerald-200 text-emerald-900 font-medium"
                  : "bg-neutral-50 hover:bg-neutral-100 border-transparent text-neutral-600"
              }`}
            >
              <span className="text-xs block truncate">{p.name}</span>
              <span className="text-[10px] text-neutral-500 font-mono">
                {p.inhale}-{p.hold1}-{p.exhale}-{p.hold2}
              </span>
            </button>
          ))}
        </div>

        {/* Breathing Visualizer Stage */}
        <div className="h-64 bg-neutral-900 rounded-2xl relative overflow-hidden flex flex-col items-center justify-center border border-neutral-800">
          {/* Radial ambient background glowing wave */}
          <div className="absolute inset-0 bg-radial-[circle_at_center,rgba(16,185,129,0.06),transparent_60%]" />

          {/* Central Breathing Ring */}
          <div className="relative w-44 h-44 flex items-center justify-center">
            {/* Animating soft breathing circle */}
            <motion.div
              className={`absolute w-24 h-24 rounded-full filter blur-xl opacity-30 transition-colors duration-1000 ${
                currentPhase === "inhale" ? "bg-emerald-400" : currentPhase === "hold" ? "bg-sky-400" : currentPhase === "exhale" ? "bg-indigo-400" : "bg-violet-400"
              }`}
              animate={{
                scale: getCircleScale() * 1.1,
              }}
              transition={{
                duration: 1.0,
                ease: "linear"
              }}
            />

            {/* Main structural expanding circle */}
            <motion.div
              id="breathing-circle-core"
              className="w-20 h-20 rounded-full border-2 border-white/20 flex flex-col items-center justify-center relative shadow-2xl"
              animate={{
                scale: getCircleScale(),
              }}
              transition={{
                duration: 1.0,
                ease: "linear"
              }}
            >
              {/* Internal timer bubble */}
              <div id="breathing-timer-display" className="text-2xl font-mono font-bold text-white tracking-widest drop-shadow-md z-10 select-none">
                {isActive ? timeLeft : pattern.inhale}
              </div>
            </motion.div>
          </div>

          {/* Current action overlay */}
          <div className="absolute bottom-6 left-0 right-0 text-center px-4">
            <AnimatePresence mode="wait">
              <motion.div
                key={isActive ? currentPhase : "idle"}
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
                className="space-y-1"
              >
                <span className="text-white font-medium text-sm block">
                  {isActive ? currentPhase.toUpperCase() : "READY"}
                </span>
                <span className="text-neutral-400 text-xs block">
                  {getInstruction()}
                </span>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Cycle count indicator */}
          {isActive && (
            <div className="absolute top-4 left-4 flex items-center gap-1.5 bg-white/10 px-2 py-1 rounded-full text-[10px] text-white">
              <Heart className="w-3 h-3 text-red-400 fill-red-400" />
              <span>Cycle {totalCycles + 1}/4</span>
            </div>
          )}
        </div>
      </div>

      <div>
        {/* Playback Controls */}
        <div className="mt-6 flex gap-3">
          {isActive ? (
            <button
              id="breathing-stop-btn"
              onClick={stopSession}
              className="w-full py-3 bg-red-50 text-red-600 hover:bg-red-100 font-semibold rounded-2xl flex items-center justify-center gap-2 transition-all border border-red-200"
            >
              <Square className="w-4 h-4 fill-current" />
              Stop Breathing Guidance
            </button>
          ) : (
            <button
              id="breathing-start-btn"
              onClick={startSession}
              className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-2xl flex items-center justify-center gap-2 transition-all shadow-md shadow-emerald-100"
            >
              <Play className="w-4 h-4 fill-current ml-0.5" />
              Start Breathing Guidance
            </button>
          )}
        </div>

        {/* Benefits panel */}
        <div className="mt-4 p-3 bg-neutral-50 rounded-xl border border-neutral-100 text-[11px] text-neutral-600 flex items-start gap-2">
          <HelpCircle className="w-3.5 h-3.5 text-neutral-400 shrink-0 mt-0.5" />
          <div>
            <strong className="text-neutral-800">Benefit:</strong> {pattern.benefit}
          </div>
        </div>
      </div>
    </div>
  );
}
