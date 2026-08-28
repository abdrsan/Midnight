"use client";

import React from "react";

interface HeaderProps {
  isProtected?: boolean;
}

export const Header: React.FC<HeaderProps> = ({ isProtected = true }) => {
  return (
    <header className="sticky top-0 z-40 w-full border-b border-white/10 bg-zinc-950/80 backdrop-blur-xl transition-all">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center md:justify-between px-4 sm:px-6 py-3.5 gap-4">
        {/* Left Title & Logo */}
        <div className="flex items-center gap-3.5">
          <div className="relative group">
            <div className="absolute -inset-1 rounded-2xl bg-gradient-to-r from-purple-600 via-indigo-600 to-cyan-500 blur-sm opacity-70 group-hover:opacity-100 transition duration-300" />
            <div className="relative w-11 h-11 rounded-xl bg-zinc-950 border border-white/15 flex items-center justify-center shadow-2xl">
              <span className="text-xl">🔒</span>
            </div>
          </div>

          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-xl font-extrabold tracking-tight text-white flex items-center gap-1.5">
                <span>Agent</span>
                <span className="text-gradient-purple">Lock</span>
              </h1>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 font-mono font-semibold">
                v1.0.0
              </span>
            </div>
            <p className="text-xs text-zinc-400 font-medium">
              Private Policies. Verifiable AI Actions.
            </p>
          </div>
        </div>

        {/* Right Network & Status Badges */}
        <div className="flex items-center gap-3 text-xs">
          {isProtected ? (
            <div className="glow-pill-emerald flex items-center gap-2 px-3 py-1.5 rounded-full text-emerald-300 font-medium">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>Agent Protected</span>
            </div>
          ) : (
            <div className="glow-pill-rose flex items-center gap-2 px-3 py-1.5 rounded-full text-rose-300 font-medium">
              <span className="w-2 h-2 rounded-full bg-rose-400 animate-pulse" />
              <span>Protection Inactive</span>
            </div>
          )}

          <div className="glow-pill-purple flex items-center gap-2 px-3.5 py-1.5 rounded-full text-purple-300 font-mono text-[11px] font-semibold">
            <span>⚡ Midnight ZK Engine</span>
          </div>

          <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-zinc-900/80 border border-white/10 text-zinc-400 font-mono text-[11px]">
            <span>Compact v0.34.0</span>
          </div>
        </div>
      </div>
    </header>
  );
};
