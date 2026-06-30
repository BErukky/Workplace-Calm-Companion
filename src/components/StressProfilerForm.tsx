import React from "react";
import { Briefcase, Flame, Sparkles, RefreshCw } from "lucide-react";
import { motion } from "motion/react";

export const STRESS_TRIGGERS = [
  "Tight Deadlines & Pressure",
  "Difficult Colleague/Client Conversation",
  "Information Overload & Backlogs",
  "Fear of Failure / Imposter Syndrome",
  "Upcoming Public Presentation",
  "Endless Back-to-Back Meetings",
  "Custom"
];

interface StressProfilerFormProps {
  role: string;
  setRole: (role: string) => void;
  trigger: string;
  setTrigger: (trigger: string) => void;
  customTrigger: string;
  setCustomTrigger: (customTrigger: string) => void;
  moodLevel: number;
  setMoodLevel: (level: number) => void;
  isLoading: boolean;
  onSubmit: (e: React.FormEvent) => void;
}

export default function StressProfilerForm({
  role,
  setRole,
  trigger,
  setTrigger,
  customTrigger,
  setCustomTrigger,
  moodLevel,
  setMoodLevel,
  isLoading,
  onSubmit,
}: StressProfilerFormProps) {
  return (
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

      <form onSubmit={onSubmit} className="space-y-4">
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
          className="w-full py-3 bg-neutral-900 hover:bg-neutral-800 disabled:bg-neutral-300 text-white font-semibold rounded-2xl flex items-center justify-center gap-2 transition-all shadow-md shadow-neutral-100 cursor-pointer"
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
  );
}
