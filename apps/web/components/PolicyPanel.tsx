"use client";

import React, { useState } from "react";
import { PrivatePolicy } from "../../../packages/agentlock-sdk/src/types";

interface PolicyPanelProps {
  policy: PrivatePolicy;
  onUpdatePolicy: (updated: Partial<PrivatePolicy>) => void;
  actionCount: number;
  onResetActionCount: () => void;
}

export const PolicyPanel: React.FC<PolicyPanelProps> = ({ policy, onUpdatePolicy, actionCount, onResetActionCount }) => {
  const [maskPrivateData, setMaskPrivateData] = useState(true);

  const categories = [
    { id: 1, label: "Travel", desc: "Flights & Hotels" },
    { id: 2, label: "Software", desc: "SaaS & Cloud Licenses" },
    { id: 3, label: "Productivity", desc: "Office & Tools" },
    { id: 4, label: "Food & Delivery", desc: "Meals & Catering" },
    { id: 5, label: "Domain & Hosting", desc: "Domains & Web Hosting" },
    { id: 99, label: "Crypto Trading", desc: "DeFi & Tokens" },
  ];

  const toggleCategory = (catId: number) => {
    const current = new Set(policy.allowedCategories);
    if (current.has(catId)) {
      current.delete(catId);
    } else {
      current.add(catId);
    }
    onUpdatePolicy({ allowedCategories: Array.from(current) });
  };

  return (
    <div className="glass-panel rounded-2xl p-5 shadow-2xl flex flex-col gap-5 border border-white/10 relative overflow-hidden">
      {/* Background Accent */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/5 rounded-full blur-3xl pointer-events-none" />

      {/* Panel Header */}
      <div className="flex items-center justify-between relative z-10">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-300 font-bold text-sm">
            🔒
          </div>
          <div>
            <h2 className="text-base font-bold text-white">Private Policies</h2>
            <p className="text-[11px] text-zinc-400 font-mono">Enforced via Midnight Compact Witnesses</p>
          </div>
        </div>
        <button
          onClick={() => setMaskPrivateData(!maskPrivateData)}
          className="text-xs px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-zinc-200 transition-all font-mono font-medium flex items-center gap-1.5"
        >
          <span>{maskPrivateData ? "👁 Show Policy" : "🔒 Mask Privacy"}</span>
        </button>
      </div>

      {/* Policy 1: Spending Limit */}
      <div className="glass-card rounded-xl p-4 flex flex-col gap-3 relative z-10">
        <div className="flex items-center justify-between text-xs">
          <span className="font-bold text-zinc-400 font-mono text-[10px] tracking-wider uppercase">
            POLICY 1 — MAX SPENDING LIMIT
          </span>
          <span className="text-[10px] px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 font-mono font-semibold">
            Witness Private State
          </span>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-zinc-200">Per-Action Spending Ceiling</span>
          <span className="text-xl font-extrabold font-mono text-cyan-300 drop-shadow">
            {maskPrivateData ? "•••••• PRIVATE" : `$${policy.maxSpendingLimit}`}
          </span>
        </div>

        <input
          type="range"
          min="100"
          max="3000"
          step="50"
          value={policy.maxSpendingLimit}
          onChange={(e) => onUpdatePolicy({ maxSpendingLimit: Number(e.target.value) })}
          className="w-full h-1.5 bg-zinc-950 rounded-lg appearance-none cursor-pointer accent-cyan-400"
        />

        <div className="flex justify-between text-[10px] text-zinc-500 font-mono">
          <span>$100</span>
          <span>Default: $500</span>
          <span>$3,000</span>
        </div>
      </div>

      {/* Policy 2: Allowed Categories */}
      <div className="glass-card rounded-xl p-4 flex flex-col gap-3 relative z-10">
        <div className="flex items-center justify-between text-xs">
          <span className="font-bold text-zinc-400 font-mono text-[10px] tracking-wider uppercase">
            POLICY 2 — ALLOWED CATEGORIES
          </span>
          <span className="text-[10px] px-2 py-0.5 rounded bg-purple-500/10 text-purple-300 border border-purple-500/20 font-mono font-semibold">
            Bitmask Set
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2">
          {categories.map((cat) => {
            const isAllowed = policy.allowedCategories.includes(cat.id);
            return (
              <button
                key={cat.id}
                onClick={() => toggleCategory(cat.id)}
                className={`p-2.5 rounded-lg border text-left transition-all ${
                  isAllowed
                    ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-300 shadow-sm shadow-emerald-500/10"
                    : "bg-zinc-950/40 border-white/5 text-zinc-500 hover:border-white/10"
                }`}
              >
                <div className="flex items-center justify-between text-xs font-bold">
                  <span>{cat.label}</span>
                  <span className="font-mono">{isAllowed ? "✓" : "✕"}</span>
                </div>
                <span className="text-[10px] text-zinc-400 block mt-0.5 font-medium">{cat.desc}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Policy 3: Daily Action Limit */}
      <div className="glass-card rounded-xl p-4 flex flex-col gap-3 relative z-10">
        <div className="flex items-center justify-between text-xs">
          <span className="font-bold text-zinc-400 font-mono text-[10px] tracking-wider uppercase">
            POLICY 3 — DAILY ACTION QUOTA
          </span>
          <button
            onClick={onResetActionCount}
            className="text-[10px] text-indigo-300 hover:text-white transition-colors font-mono font-bold underline underline-offset-2"
          >
            Reset Quota ({actionCount})
          </button>
        </div>

        <div className="flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-zinc-200 block">Actions Executed Today</span>
            <span className="text-[11px] text-zinc-400">
              {actionCount} of {policy.maxDailyActions} quota slots used
            </span>
          </div>

          <div className="flex items-center gap-2">
            {[...Array(policy.maxDailyActions)].map((_, i) => (
              <div
                key={i}
                className={`w-3.5 h-3.5 rounded-full border transition-all ${
                  i < actionCount
                    ? "bg-amber-400 border-amber-300 shadow-md shadow-amber-400/50 scale-110"
                    : "bg-zinc-950 border-white/15"
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
