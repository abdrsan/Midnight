"use client";

import React, { useState } from "react";
import { AuthorizationResult } from "../../../packages/agentlock-sdk/src/types";
import { AttestationReceiptModal } from "./AttestationReceiptModal";

interface ActionHistoryProps {
  logs: AuthorizationResult[];
}

export const ActionHistory: React.FC<ActionHistoryProps> = ({ logs }) => {
  const [selectedLog, setSelectedLog] = useState<AuthorizationResult | null>(null);

  return (
    <div className="glass-panel rounded-2xl p-5 shadow-2xl flex flex-col gap-4 border border-white/10 relative overflow-hidden">
      {/* Ambient glow accent */}
      <div className="absolute bottom-0 right-0 w-80 h-80 bg-indigo-500/5 rounded-full blur-3xl pointer-events-none" />

      {/* Header */}
      <div className="flex items-center justify-between relative z-10">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-300 font-bold text-sm">
            📜
          </div>
          <div>
            <h2 className="text-base font-bold text-white">Action History &amp; Audit Log</h2>
            <p className="text-[11px] text-zinc-400 font-mono">Verifiable ZK-backed trace of all AgentLock authorization outcomes</p>
          </div>
        </div>
        <span className="text-[11px] font-mono font-semibold px-2.5 py-1 rounded-full bg-white/5 border border-white/10 text-zinc-300">
          {logs.length} Log Entries
        </span>
      </div>

      {/* Log List */}
      {logs.length === 0 ? (
        <div className="glass-card rounded-xl p-8 text-center text-xs text-zinc-500 font-mono border border-white/5 relative z-10">
          No actions logged yet. Execute a scenario or AI agent proposal to generate ZK authorization events.
        </div>
      ) : (
        <div className="flex flex-col gap-2.5 max-h-[320px] overflow-y-auto pr-1 scrollbar-thin relative z-10">
          {logs.map((log, idx) => (
            <div
              key={`${log.proofHash}-${log.timestamp}-${idx}`}
              className="glass-card rounded-xl p-3.5 flex flex-col md:flex-row md:items-center justify-between gap-3 border border-white/10 hover:border-indigo-500/40 transition-all"
            >
              <div className="flex items-start gap-3">
                <div
                  className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold shadow-inner ${
                    log.authorized
                      ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30"
                      : "bg-rose-500/15 text-rose-300 border border-rose-500/30"
                  }`}
                >
                  {log.authorized ? "✓" : "✕"}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-white">{log.action.title}</span>
                    <span className="text-[10px] px-2 py-0.5 rounded-md bg-white/5 text-zinc-300 font-mono border border-white/10 font-medium">
                      {log.action.category}
                    </span>
                  </div>
                  <p className="text-[11px] text-zinc-400 mt-0.5">{log.reason}</p>
                </div>
              </div>

              <div className="flex items-center justify-between md:justify-end gap-3 text-xs font-mono">
                <span className="font-extrabold text-white text-sm">${log.action.amount}</span>
                <span
                  className={`px-2.5 py-0.5 rounded-md text-[10px] font-bold ${
                    log.authorized
                      ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30"
                      : "bg-rose-500/15 text-rose-300 border border-rose-500/30"
                  }`}
                >
                  {log.authorized ? "AUTHORIZED" : "BLOCKED"}
                </span>

                <button
                  onClick={() => setSelectedLog(log)}
                  className="px-3 py-1 rounded-lg bg-purple-500/15 hover:bg-purple-500/25 text-purple-200 border border-purple-500/30 text-[10px] font-bold transition-all flex items-center gap-1.5 shadow-sm shadow-purple-500/10"
                >
                  <span>🛡️ View ZK Receipt</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Attestation Receipt Modal */}
      <AttestationReceiptModal log={selectedLog} onClose={() => setSelectedLog(null)} />
    </div>
  );
};
