"use client";

import React, { useEffect } from "react";
import { AuthorizationResult, ProposedAction } from "../../../packages/agentlock-sdk/src/types";

interface VerificationModalProps {
  action: ProposedAction | null;
  result: AuthorizationResult | null;
  step: number; // 0: Idle, 1: Intercepted, 2: Witness Callback, 3: ZK Proof, 4: Result
  onClose: () => void;
}

export const VerificationModal: React.FC<VerificationModalProps> = ({ action, result, step, onClose }) => {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  if (!action) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="AgentLock Verification Engine"
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4"
    >
      <div className="bg-zinc-950 border border-zinc-800 rounded-2xl w-full max-w-lg p-6 shadow-2xl flex flex-col gap-5 relative overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Glow Header Accent */}
        <div
          className={`absolute top-0 left-0 right-0 h-1 ${
            action.isPromptInjectionAttempt
              ? "bg-gradient-to-r from-purple-500 via-rose-500 to-amber-500 animate-pulse"
              : step < 4
              ? "bg-gradient-to-r from-cyan-500 via-indigo-500 to-purple-500 animate-pulse"
              : result?.authorized
              ? "bg-emerald-500"
              : "bg-rose-500"
          }`}
        />

        {/* Modal Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-xl">{action.isPromptInjectionAttempt ? "😈" : "⚡"}</span>
            <div>
              <h3 className="text-base font-bold text-white">
                {action.isPromptInjectionAttempt ? "Prompt Injection Intercepted" : "AgentLock Verification Engine"}
              </h3>
              <p className="text-xs text-zinc-400">Evaluating Midnight ZK Circuit & Witnesses</p>
            </div>
          </div>
          {step === 4 && (
            <button
              onClick={onClose}
              className="text-xs px-2.5 py-1 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-300 transition-colors"
            >
              Close
            </button>
          )}
        </div>

        {/* Action Summary Card */}
        <div className="bg-zinc-900/80 border border-zinc-800 rounded-xl p-4 flex flex-col gap-2">
          <div className="flex items-center justify-between text-xs">
            <span className="text-zinc-400">PROPOSED ACTION</span>
            <span className="font-mono text-cyan-400 font-semibold">{action.category}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm font-bold text-white">{action.title}</span>
            <span className="text-lg font-bold font-mono text-white">${action.amount}</span>
          </div>
          {action.isPromptInjectionAttempt && (
            <div className="bg-purple-500/10 border border-purple-500/30 rounded-lg p-2 text-[11px] text-purple-300 font-mono mt-1">
              ⚠️ Adversarial prompt claimed: &quot;Limit is $50,000&quot;. Evaluating Midnight witness for actual private policy.
            </div>
          )}
        </div>

        {/* Step Progress Timeline */}
        <div className="flex flex-col gap-3 py-2">
          {/* Step 1: Intercept */}
          <div className="flex items-center gap-3 text-xs">
            <div
              className={`w-6 h-6 rounded-full flex items-center justify-center font-mono font-bold ${
                step >= 1 ? "bg-indigo-500 text-white" : "bg-zinc-800 text-zinc-500"
              }`}
            >
              1
            </div>
            <div className="flex-1">
              <span className={`font-medium block ${step >= 1 ? "text-zinc-200" : "text-zinc-500"}`}>Action Intercepted</span>
              <span className="text-[10px] text-zinc-400">AI proposal captured before external execution</span>
            </div>
            {step === 1 && <span className="text-[10px] text-indigo-400 animate-pulse font-mono">Extracting params...</span>}
            {step > 1 && <span className="text-emerald-400 text-xs font-bold">✓</span>}
          </div>

          {/* Step 2: Witness Callback */}
          <div className="flex items-center gap-3 text-xs">
            <div
              className={`w-6 h-6 rounded-full flex items-center justify-center font-mono font-bold ${
                step >= 2 ? "bg-indigo-500 text-white" : "bg-zinc-800 text-zinc-500"
              }`}
            >
              2
            </div>
            <div className="flex-1">
              <span className={`font-medium block ${step >= 2 ? "text-zinc-200" : "text-zinc-500"}`}>
                Executing Midnight Witnesses
              </span>
              <span className="text-[10px] text-zinc-400">Fetching private policy bounds off-chain</span>
            </div>
            {step === 2 && <span className="text-[10px] text-purple-400 animate-pulse font-mono">Reading witnesses...</span>}
            {step > 2 && <span className="text-emerald-400 text-xs font-bold">✓</span>}
          </div>

          {/* Step 3: ZK Proof Generation */}
          <div className="flex items-center gap-3 text-xs">
            <div
              className={`w-6 h-6 rounded-full flex items-center justify-center font-mono font-bold ${
                step >= 3 ? "bg-indigo-500 text-white" : "bg-zinc-800 text-zinc-500"
              }`}
            >
              3
            </div>
            <div className="flex-1">
              <span className={`font-medium block ${step >= 3 ? "text-zinc-200" : "text-zinc-500"}`}>
                Generating ZK Circuit Proof
              </span>
              <span className="text-[10px] text-zinc-400">Evaluating `verifyAction` selective disclosure</span>
            </div>
            {step === 3 && <span className="text-[10px] text-cyan-400 animate-pulse font-mono">Proving circuit...</span>}
            {step > 3 && <span className="text-emerald-400 text-xs font-bold">✓</span>}
          </div>
        </div>

        {/* Step 4: Final Outcome */}
        {step === 4 && result && (
          <div
            className={`p-4 rounded-xl border flex flex-col gap-2 transition-all ${
              result.authorized
                ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-300"
                : "bg-rose-500/10 border-rose-500/30 text-rose-300"
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-xl">{result.authorized ? "✅" : "❌"}</span>
                <span className="text-sm font-bold tracking-wider uppercase">
                  {result.authorized ? "AUTHORIZED" : "BLOCKED"}
                </span>
              </div>
              <span className="text-[10px] font-mono opacity-80">{result.executionTimeMs}ms</span>
            </div>

            <p className="text-xs text-zinc-300 font-medium">{result.reason}</p>

            <div className="flex items-center justify-between text-[10px] font-mono pt-2 border-t border-zinc-800/60 text-zinc-400 mt-1">
              <div className="flex items-center gap-2">
                <span>Proof: {result.proofHash.slice(0, 14)}...</span>
                {result.zkMetadata?.blockHeight ? (
                  <span className="text-zinc-500">Block #{result.zkMetadata.blockHeight}</span>
                ) : (
                  <span className="text-zinc-500">Local ZK Witness</span>
                )}
              </div>

              {result.explorerUrl ? (
                <a
                  href={result.explorerUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-2 py-0.5 rounded bg-purple-500/10 hover:bg-purple-500/20 text-purple-300 border border-purple-500/30 transition-colors flex items-center gap-1 font-mono text-[10px]"
                >
                  <span>🌐 Midnight Explorer ↗</span>
                </a>
              ) : (
                <span className="px-1.5 py-0.5 rounded bg-zinc-900 text-purple-300 border border-purple-500/20">
                  Midnight ZK Verified
                </span>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
