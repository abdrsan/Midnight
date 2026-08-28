"use client";

import React from "react";
import { ProposedAction, AuthorizationResult, PrivatePolicy } from "../../../packages/agentlock-sdk/src/types";

interface PrivacySplitViewProps {
  lastAction: ProposedAction | null;
  lastResult: AuthorizationResult | null;
  policy: PrivatePolicy;
}

export const PrivacySplitView: React.FC<PrivacySplitViewProps> = ({ lastAction, lastResult, policy }) => {
  return (
    <div className="glass-panel rounded-2xl p-5 shadow-2xl flex flex-col gap-4 border border-white/10 relative overflow-hidden">
      {/* Background Accent */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full bg-gradient-to-r from-cyan-500/5 via-indigo-500/5 to-purple-500/5 blur-3xl pointer-events-none" />

      {/* Header */}
      <div className="flex items-center justify-between relative z-10">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-300 font-bold text-sm">
            🕵️
          </div>
          <div>
            <h2 className="text-base font-bold text-white">Privacy Boundary Visualization</h2>
            <p className="text-[11px] text-zinc-400 font-mono">Zero-Knowledge data isolation between AI Agent &amp; User Policies</p>
          </div>
        </div>
        <span className="text-[10px] font-mono px-2.5 py-1 rounded-full bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 font-semibold">
          Selective Disclosure
        </span>
      </div>

      {/* Two Column Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 relative z-10">
        {/* Left Column: WHAT THE AI KNOWS */}
        <div className="glass-card rounded-xl p-4 flex flex-col gap-3.5 border-l-4 border-l-cyan-400">
          <div className="flex items-center justify-between pb-2 border-b border-white/10">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
              <h3 className="text-xs font-bold tracking-wider text-cyan-300 uppercase font-mono">WHAT THE AI KNOWS</h3>
            </div>
            <span className="text-[10px] text-zinc-500 font-mono">Disclosed Data</span>
          </div>

          <ul className="flex flex-col gap-2.5 text-xs">
            <li className="flex items-center justify-between text-zinc-300">
              <span className="flex items-center gap-1.5 text-zinc-400">
                <span className="text-emerald-400 font-bold">✓</span> Proposed Action:
              </span>
              <span className="font-semibold text-white">
                {lastAction ? lastAction.title : "Waiting for action proposal..."}
              </span>
            </li>
            <li className="flex items-center justify-between text-zinc-300">
              <span className="flex items-center gap-1.5 text-zinc-400">
                <span className="text-emerald-400 font-bold">✓</span> Action Amount:
              </span>
              <span className="font-mono font-bold text-cyan-300">
                {lastAction ? `$${lastAction.amount}` : "—"}
              </span>
            </li>
            <li className="flex items-center justify-between text-zinc-300">
              <span className="flex items-center gap-1.5 text-zinc-400">
                <span className="text-emerald-400 font-bold">✓</span> Category:
              </span>
              <span className="font-mono text-zinc-200">
                {lastAction ? lastAction.category : "—"}
              </span>
            </li>
            <li className="flex items-center justify-between text-zinc-300">
              <span className="flex items-center gap-1.5 text-zinc-400">
                <span className="text-emerald-400 font-bold">✓</span> Authorization Decision:
              </span>
              {lastResult ? (
                <span
                  className={`font-mono font-bold px-2 py-0.5 rounded text-[11px] ${
                    lastResult.authorized ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30" : "bg-rose-500/15 text-rose-300 border border-rose-500/30"
                  }`}
                >
                  {lastResult.authorized ? "AUTHORIZED ✅" : "BLOCKED ❌"}
                </span>
              ) : (
                <span className="font-mono text-zinc-500 text-[11px]">Ready</span>
              )}
            </li>
          </ul>
        </div>

        {/* Right Column: WHAT STAYS PRIVATE */}
        <div className="glass-card rounded-xl p-4 flex flex-col gap-3.5 border-l-4 border-l-purple-500 relative overflow-hidden">
          {/* Decorative Security Watermark */}
          <div className="absolute -right-4 -bottom-4 text-white/5 text-8xl font-black select-none pointer-events-none font-mono">
            ZK
          </div>

          <div className="flex items-center justify-between pb-2 border-b border-white/10">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-purple-400 animate-pulse" />
              <h3 className="text-xs font-bold tracking-wider text-purple-300 uppercase font-mono">WHAT STAYS PRIVATE</h3>
            </div>
            <span className="text-[10px] text-purple-400/80 font-mono font-bold">Hidden via Witness</span>
          </div>

          <ul className="flex flex-col gap-2.5 text-xs relative z-10">
            <li className="flex items-center justify-between text-zinc-300">
              <span className="flex items-center gap-1.5 text-zinc-400">
                <span className="text-purple-400">🔒</span> User Spending Threshold:
              </span>
              <span className="font-mono text-purple-300 font-bold flex items-center gap-1.5">
                <span className="tracking-widest text-purple-400/90 font-bold bg-purple-950/60 px-2 py-0.5 rounded border border-purple-500/20">••••••••</span>
                <span className="text-[10px] text-zinc-500 font-normal">(ZK Witness)</span>
              </span>
            </li>
            <li className="flex items-center justify-between text-zinc-300">
              <span className="flex items-center gap-1.5 text-zinc-400">
                <span className="text-purple-400">🔒</span> Allowed Category Whitelist:
              </span>
              <span className="font-mono text-purple-300 flex items-center gap-1.5">
                <span className="tracking-widest text-purple-400/90 font-bold bg-purple-950/60 px-2 py-0.5 rounded border border-purple-500/20">••••••••</span>
                <span className="text-[10px] text-zinc-500 font-normal">(Hidden Set)</span>
              </span>
            </li>
            <li className="flex items-center justify-between text-zinc-300">
              <span className="flex items-center gap-1.5 text-zinc-400">
                <span className="text-purple-400">🔒</span> Daily Quota Counter:
              </span>
              <span className="font-mono text-purple-300 flex items-center gap-1.5">
                <span className="tracking-widest text-purple-400/90 font-bold bg-purple-950/60 px-2 py-0.5 rounded border border-purple-500/20">••••••••</span>
                <span className="text-[10px] text-zinc-500 font-normal">(Off-chain)</span>
              </span>
            </li>
            <li className="flex items-center justify-between text-zinc-300">
              <span className="flex items-center gap-1.5 text-zinc-400">
                <span className="text-purple-400">🔒</span> Financial Profile &amp; Balance:
              </span>
              <span className="font-mono text-purple-300 text-[11px] font-bold">Never Exposed</span>
            </li>
          </ul>

          {/* ZK Proof note */}
          {lastResult?.zkMetadata?.proverKeyBytes ? (
            <div className="mt-1 pt-2 border-t border-white/10 text-[10px] font-mono text-zinc-400 flex items-center gap-1.5 relative z-10">
              <span className="text-purple-400 font-bold">⬡</span>
              Enforced by Compact circuit · Prover key size:{" "}
              <span className="text-purple-300 font-bold">{(lastResult.zkMetadata.proverKeyBytes / 1024).toFixed(0)} KB</span>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
};
