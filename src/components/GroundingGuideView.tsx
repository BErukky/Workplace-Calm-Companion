import React from "react";
import { 
  Smile, 
  AlertCircle, 
  HeartHandshake, 
  BookOpen, 
  CheckCircle, 
  ArrowRight, 
  PenTool, 
  Sparkles 
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { GroundingGuide } from "../types";

interface GroundingGuideViewProps {
  isLoading: boolean;
  apiError: string | null;
  groundingGuide: GroundingGuide | null;
  trigger: string;
  customTrigger: string;
  onRetry: (e: React.FormEvent) => void;
  completedSomaticSteps: boolean[];
  onToggleSomaticStep: (idx: number) => void;
  completedMicroBreak: boolean;
  onToggleMicroBreak: () => void;
  currentSessionActive: boolean;
  moodAfter: number;
  setMoodAfter: (level: number) => void;
  sessionNotes: string;
  setSessionNotes: (notes: string) => void;
  onFinalizeSession: () => void;
}

export default function GroundingGuideView({
  isLoading,
  apiError,
  groundingGuide,
  trigger,
  customTrigger,
  onRetry,
  completedSomaticSteps,
  onToggleSomaticStep,
  completedMicroBreak,
  onToggleMicroBreak,
  currentSessionActive,
  moodAfter,
  setMoodAfter,
  sessionNotes,
  setSessionNotes,
  onFinalizeSession,
}: GroundingGuideViewProps) {
  return (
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
                  onClick={(e) => onRetry(e)}
                  className="mt-3 text-xs font-semibold bg-red-100 hover:bg-red-200 text-red-800 px-3 py-1.5 rounded-lg transition-all cursor-pointer"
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
                    onClick={() => onToggleSomaticStep(idx)}
                    className={`w-full text-left p-3.5 rounded-xl border transition-all flex items-start gap-3 cursor-pointer ${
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
                    onClick={onToggleMicroBreak}
                    className={`mt-3 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all border flex items-center gap-1.5 cursor-pointer ${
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
                    onClick={onFinalizeSession}
                    className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl transition-all shadow-sm cursor-pointer"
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
  );
}
