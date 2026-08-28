"use client";

import React, { useState } from "react";
import { AgentSession } from "../../../packages/agentlock-sdk/src/types";

interface SessionManagerProps {
  sessions: AgentSession[];
  onRevokeSession: (sessionId: string) => void;
  onCreateSession?: (session: Omit<AgentSession, "createdAt">) => void;
}

export const SessionManager: React.FC<SessionManagerProps> = ({ sessions, onRevokeSession, onCreateSession }) => {
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [agentName, setAgentName] = useState("SaaS Procurement Bot");
  const [maxLimit, setMaxLimit] = useState(300);
  const [scopes, setScopes] = useState<string[]>(["software", "productivity"]);

  const toggleScope = (scope: string) => {
    setScopes((prev) => (prev.includes(scope) ? prev.filter((s) => s !== scope) : [...prev, scope]));
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!onCreateSession) return;

    const newSession: Omit<AgentSession, "createdAt"> = {
      sessionId: `session-agent-${Date.now().toString().slice(-4)}`,
      agentId: `bot-${Date.now().toString().slice(-4)}`,
      agentName,
      scopes,
      maxSpendingLimit: maxLimit,
      expiresAt: Date.now() + 24 * 3600 * 1000,
      revoked: false,
    };

    onCreateSession(newSession);
    setShowCreateModal(false);
  };

  return (
    <div className="glass-panel rounded-2xl p-5 shadow-2xl flex flex-col gap-4 border border-white/10 relative overflow-hidden">
      {/* Background glow accent */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-cyan-500/5 rounded-full blur-3xl pointer-events-none" />

      {/* Header */}
      <div className="flex items-center justify-between relative z-10">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-300 font-bold text-sm">
            🔑
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold text-white">Revocable Agent Sessions</h2>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-cyan-500/15 text-cyan-300 font-mono font-semibold border border-cyan-500/20">
                OAuth for AI
              </span>
            </div>
            <p className="text-[11px] text-zinc-400">Manage time-boxed agent scope delegations and instantly revoke access</p>
          </div>
        </div>

        {onCreateSession && (
          <button
            onClick={() => setShowCreateModal(true)}
            className="text-xs px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold transition-all shadow-md shadow-indigo-600/30 flex items-center gap-1 font-mono"
          >
            <span>➕ Issue Key</span>
          </button>
        )}
      </div>

      {/* Session Cards */}
      <div className="flex flex-col gap-2.5 relative z-10">
        {sessions.map((session) => (
          <div
            key={session.sessionId}
            className={`p-3.5 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-all ${
              session.revoked
                ? "bg-rose-950/20 border-rose-500/30 opacity-60"
                : "glass-card border-white/10 hover:border-white/20"
            }`}
          >
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-white">{session.agentName}</span>
                <span
                  className={`text-[10px] px-2 py-0.5 rounded-md font-mono font-bold ${
                    session.revoked
                      ? "bg-rose-500/15 text-rose-300 border border-rose-500/30"
                      : "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30"
                  }`}
                >
                  {session.revoked ? "REVOKED ✕" : "ACTIVE ✓"}
                </span>
              </div>
              <div className="flex items-center gap-2 text-[11px] text-zinc-400 mt-1 font-mono">
                <span>Scopes: [{session.scopes.join(", ")}]</span>
                <span>•</span>
                <span className="text-cyan-300 font-semibold">Ceiling: ${session.maxSpendingLimit}</span>
              </div>
            </div>

            <div className="flex items-center justify-between sm:justify-end gap-3">
              {!session.revoked && (
                <button
                  onClick={() => onRevokeSession(session.sessionId)}
                  className="text-xs px-3 py-1.5 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 border border-rose-500/30 font-bold transition-all font-mono"
                >
                  ⚡ Revoke Access
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Create Agent Key Modal */}
      {showCreateModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Issue New Scoped Agent Session Key"
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4"
        >
          <div className="glass-panel border border-indigo-500/30 rounded-2xl w-full max-w-md p-6 shadow-2xl flex flex-col gap-4 animate-in fade-in zoom-in-95 duration-200 relative overflow-hidden">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                🔑 Issue New Scoped Agent Session Key
              </h3>
              <button
                onClick={() => setShowCreateModal(false)}
                className="text-xs px-2.5 py-1 bg-white/5 text-zinc-400 rounded-lg hover:text-white border border-white/10"
              >
                Close
              </button>
            </div>

            <form onSubmit={handleCreate} className="flex flex-col gap-3 text-xs">
              <div>
                <label className="text-zinc-400 block mb-1 font-mono">Agent / Bot Name:</label>
                <input
                  type="text"
                  value={agentName}
                  onChange={(e) => setAgentName(e.target.value)}
                  className="w-full bg-zinc-950 border border-white/10 focus:border-indigo-500 rounded-xl px-3 py-2 text-white outline-none"
                  required
                />
              </div>

              <div>
                <label className="text-zinc-400 block mb-1 font-mono">Session Spending Ceiling ($):</label>
                <input
                  type="number"
                  min="50"
                  max="1000"
                  value={maxLimit}
                  onChange={(e) => setMaxLimit(Number(e.target.value))}
                  className="w-full bg-zinc-950 border border-white/10 focus:border-indigo-500 rounded-xl px-3 py-2 text-white outline-none font-mono"
                  required
                />
              </div>

              <div>
                <label className="text-zinc-400 block mb-1 font-mono">Permitted Scopes:</label>
                <div className="flex items-center gap-2">
                  {["travel", "software", "productivity"].map((sc) => (
                    <button
                      type="button"
                      key={sc}
                      onClick={() => toggleScope(sc)}
                      className={`px-3 py-1.5 rounded-lg border font-mono text-[11px] capitalize transition-all ${
                        scopes.includes(sc)
                          ? "bg-indigo-500/20 border-indigo-500/50 text-indigo-300 font-bold"
                          : "bg-zinc-950 border-white/10 text-zinc-500"
                      }`}
                    >
                      {sc} {scopes.includes(sc) ? "✓" : "+"}
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-3 border-t border-white/10 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 bg-white/5 text-zinc-300 rounded-xl font-medium border border-white/10"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold rounded-xl shadow-md shadow-indigo-600/30 font-mono"
                >
                  ⚡ Generate Key
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
