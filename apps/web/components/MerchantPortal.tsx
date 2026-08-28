"use client";

import React, { useState } from "react";
import { AuthorizationResult, MerchantVerificationResult } from "../../../packages/agentlock-sdk/src/types";

interface MerchantPortalProps {
  lastResult: AuthorizationResult | null;
  onVerifyProof: (proofHash: string) => MerchantVerificationResult | null;
}

export const MerchantPortal: React.FC<MerchantPortalProps> = ({ lastResult, onVerifyProof }) => {
  const [verificationOutput, setVerificationOutput] = useState<MerchantVerificationResult | null>(null);
  const [isVerifyingProof, setIsVerifyingProof] = useState<boolean>(false);

  const handleVerify = () => {
    if (!lastResult || isVerifyingProof) return;
    setIsVerifyingProof(true);
    setVerificationOutput(null);

    setTimeout(() => {
      const res = onVerifyProof(lastResult.proofHash);
      setVerificationOutput(res);
      setIsVerifyingProof(false);
    }, 400);
  };

  return (
    <div className="glass-panel rounded-2xl p-5 shadow-2xl flex flex-col gap-4 border border-purple-500/30 relative overflow-hidden">
      {/* Ambient background glow */}
      <div className="absolute -top-12 -left-12 w-48 h-48 bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Header */}
      <div className="flex items-center justify-between relative z-10">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-300 font-bold text-sm">
            🌐
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold text-white">Merchant Verification Portal</h2>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-purple-500/15 text-purple-300 font-mono font-semibold border border-purple-500/20">
                Stripe for AI Gateway
              </span>
            </div>
            <p className="text-[11px] text-zinc-400">
              Third-party merchants verify ZK proofs without learning user spending limits or bank balances
            </p>
          </div>
        </div>
      </div>

      {/* Main Terminal */}
      {lastResult && lastResult.authorized ? (
        <div className="glass-card rounded-xl p-4 flex flex-col gap-3.5 border border-white/10 relative z-10">
          <div className="flex items-center justify-between text-xs pb-2 border-b border-white/10 font-mono">
            <span className="text-zinc-400">INCOMING TRANSACTION PROOF</span>
            <span className="text-purple-300 font-bold">British Airways Terminal #884</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs font-mono">
            <div className="bg-zinc-950/80 p-2.5 rounded-lg border border-white/5">
              <span className="text-[10px] text-zinc-500 block">AMOUNT</span>
              <span className="text-white font-extrabold">${lastResult.action.amount}</span>
            </div>
            <div className="bg-zinc-950/80 p-2.5 rounded-lg border border-white/5">
              <span className="text-[10px] text-zinc-500 block">CATEGORY</span>
              <span className="text-cyan-300 font-bold">{lastResult.action.category}</span>
            </div>
            <div className="bg-zinc-950/80 p-2.5 rounded-lg border border-white/5">
              <span className="text-[10px] text-zinc-500 block">ZK PROOF HASH</span>
              <span className="text-purple-300 truncate block font-bold">{lastResult.proofHash.slice(0, 14)}...</span>
            </div>
          </div>

          <button
            disabled={isVerifyingProof}
            onClick={handleVerify}
            className="w-full py-2.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white rounded-xl text-xs font-bold transition-all shadow-md shadow-purple-500/20 disabled:opacity-50 flex items-center justify-center gap-2 font-mono"
          >
            {isVerifyingProof ? (
              <>
                <span className="w-3.5 h-3.5 rounded-full border-2 border-white border-t-transparent animate-spin" />
                <span>Validating ZK Proof Commitment...</span>
              </>
            ) : (
              <span>⚡ Verify Proof as Third-Party Merchant</span>
            )}
          </button>

          {/* Verification Result Card */}
          {verificationOutput && (
            <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-xl p-3.5 text-xs flex flex-col gap-2 animate-in fade-in duration-200 shadow-inner">
              <div className="flex items-center justify-between">
                <span className="font-bold text-emerald-300 font-mono">VALID MIDNIGHT ZK PROOF ✅</span>
                <span className="text-[10px] text-zinc-400 font-mono">
                  Verified by {verificationOutput.verifierContract}
                </span>
              </div>
              <p className="text-[11px] text-zinc-300">
                British Airways verified that this payment is cryptographically authorized under user policy rules.
              </p>
              <div className="pt-2 border-t border-emerald-500/20 text-[10px] font-mono flex flex-col gap-1">
                {verificationOutput.hiddenDataGuarantees.map((g, i) => (
                  <span key={i} className="text-purple-300 font-medium">
                    {g}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="bg-zinc-950/60 border border-white/5 rounded-xl p-6 text-center text-xs font-mono text-zinc-500">
          No authorized action pending verification. Execute an authorized action to trigger the Merchant Verification Portal.
        </div>
      )}
    </div>
  );
};
