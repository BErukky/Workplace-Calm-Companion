import React from "react";
import { History, Trash2, Award } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { StressLog } from "../types";

interface StressReliefHistoryProps {
  logs: StressLog[];
  onClearAllLogs: () => void;
  onDeleteLog: (id: string) => void;
}

export default function StressReliefHistory({
  logs,
  onClearAllLogs,
  onDeleteLog,
}: StressReliefHistoryProps) {
  return (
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
            onClick={onClearAllLogs}
            className="text-[10px] text-red-500 hover:text-red-600 font-semibold flex items-center gap-1 cursor-pointer"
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
              <p className="text-[10px] text-neutral-400 max-w-[200px] mt-1 text-center">Log stress level reduction values as you run cycles.</p>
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
                    onClick={() => onDeleteLog(log.id)}
                    className="absolute top-2 right-2 p-1 text-neutral-300 hover:text-red-500 transition-all rounded-md cursor-pointer"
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
  );
}
