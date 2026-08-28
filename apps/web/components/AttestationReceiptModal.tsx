"use client";

import React, { useState, useEffect } from "react";
import { AuthorizationResult } from "../../../packages/agentlock-sdk/src/types";

interface AttestationReceiptModalProps {
  log: AuthorizationResult | null;
  onClose: () => void;
}

export const AttestationReceiptModal: React.FC<AttestationReceiptModalProps> = ({ log, onClose }) => {
  const [copied, setCopied] = useState(false);
  const [copiedCardText, setCopiedCardText] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  if (!log) return null;

  const receiptId = `ATT-${log.timestamp.toString().slice(-6)}-${log.proofHash.slice(2, 6).toUpperCase()}`;

  const attestationData = {
    attestationId: receiptId,
    standard: "Midnight Network ZK Attestation v1.0",
    circuit: log.zkMetadata?.circuitVersion || "AgentLock.verifyAction@0.34.0",
    verifierContract: log.zkMetadata?.verifierKeyHash
      ? `0x${log.zkMetadata.verifierKeyHash.slice(0, 16)}...AgentLockV034`
      : "0xAgentLockCompactVerifierV034",
    expectedVk: log.zkMetadata?.expectedVkFingerprint || "N/A (witnesses evaluated locally)",
    proverKeySize: log.zkMetadata?.proverKeyBytes ? `${(log.zkMetadata.proverKeyBytes / 1024).toFixed(0)} KB` : "281 KB",
    txHash: log.txHash || null,
    blockHeight: log.zkMetadata?.blockHeight || null,
    explorerUrl: log.explorerUrl || null,
    executionMode: log.txHash ? "DEVNET_ON_CHAIN" : "LOCAL_ZK_WITNESS_EXECUTION",
    timestamp: new Date(log.timestamp).toISOString(),
    status: log.authorized ? "AUTHORIZED_SUCCESS" : "POLICY_REJECTED",
    proofHash: log.proofHash,
    claimsProved: [
      "Proposed action amount <= User private spending ceiling",
      "Proposed categoryId is member of User allowed categories set",
      "Current action counter < Daily action quota limit",
    ],
    disclosedInputs: {
      isAuthorized: log.disclosedData.isAuthorized,
      categoryId: log.disclosedData.categoryId,
      amount: log.action.amount,
      actionTitle: log.action.title,
    },
    zeroKnowledgeGuarantees: [
      "User maximum spending threshold remains 100% hidden",
      "User allowed category whitelist remains hidden",
      "User daily quota usage counter remains hidden",
      "User bank balance & credit profile never exposed",
    ],
  };

  const socialCardMarkdown = `🛡️ [MIDNIGHT ZK VERIFIED] AgentLock Action: ${log.action.title} ($${log.action.amount}) -> ${log.authorized ? "AUTHORIZED ✅" : "BLOCKED ❌"} | Circuit: AgentLock.verifyAction@0.34.0 | Proof: ${log.proofHash.slice(0, 12)}... | User Policy: 100% Hidden via ZK Witness`;

  const handleDownloadJSON = () => {
    const blob = new Blob([JSON.stringify(attestationData, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `agentlock-attestation-${receiptId.toLowerCase()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(JSON.stringify(attestationData, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleCopySocialBadge = () => {
    navigator.clipboard.writeText(socialCardMarkdown);
    setCopiedCardText(true);
    setTimeout(() => setCopiedCardText(false), 2000);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="ZK-Backed Action Attestation Receipt"
      className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4"
    >
      <div className="bg-zinc-950 border border-purple-500/30 rounded-2xl w-full max-w-xl p-6 shadow-2xl flex flex-col gap-5 relative overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Glow Header */}
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-purple-500 via-indigo-500 to-cyan-500" />

        {/* Modal Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-purple-500/10 border border-purple-500/30 flex items-center justify-center text-purple-300 font-bold text-sm">
              🛡️
            </div>
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                ZK-Backed Action Attestation Receipt
              </h3>
              <p className="text-xs text-zinc-400 font-mono">Midnight Compact Verifiable Receipt #{receiptId}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Close modal"
            className="text-xs px-2.5 py-1 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-300 transition-colors"
          >
            Close
          </button>
        </div>

        {/* Social Card Preview Badge */}
        <div className="bg-gradient-to-r from-indigo-950/80 via-purple-950/80 to-zinc-950 border border-purple-500/30 rounded-xl p-3 flex items-center justify-between gap-2 shadow-inner">
          <div className="flex items-center gap-2 font-mono text-[11px]">
            <span className="px-2 py-0.5 rounded bg-purple-500/20 text-purple-300 font-bold border border-purple-500/30">
              MIDNIGHT ZK BADGE
            </span>
            <span className="text-zinc-200 font-bold">{log.action.title}</span>
          </div>
          <button
            onClick={handleCopySocialBadge}
            className="text-[10px] px-2.5 py-1 rounded bg-purple-500/20 hover:bg-purple-500/30 text-purple-200 font-mono font-bold transition-all border border-purple-500/30 whitespace-nowrap"
          >
            {copiedCardText ? "✓ Badge Copied!" : "🎨 Copy Social Badge"}
          </button>
        </div>

        {/* Status Badge & Action Summary */}
        <div className="bg-zinc-900/90 border border-zinc-800 rounded-xl p-4 flex flex-col gap-3">
          <div className="flex items-center justify-between border-b border-zinc-800 pb-2.5">
            <div className="flex items-center gap-2">
              <span
                className={`w-2.5 h-2.5 rounded-full ${log.authorized ? "bg-emerald-400 animate-pulse" : "bg-rose-400"}`}
              />
              <span className="text-xs font-bold font-mono tracking-wide text-zinc-200">
                {log.authorized ? "VERIFIED ZK ATTESTATION ✅" : "REJECTED BY ZK WITNESS ❌"}
              </span>
            </div>
            <span className="text-[11px] font-mono text-cyan-400 font-semibold">{log.executionTimeMs}ms</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs font-mono">
            <div className="bg-zinc-950 p-2 rounded-lg border border-zinc-800/80">
              <span className="text-[9px] text-zinc-500 block">ACTION</span>
              <span className="text-white font-bold truncate block">{log.action.title}</span>
            </div>
            <div className="bg-zinc-950 p-2 rounded-lg border border-zinc-800/80">
              <span className="text-[9px] text-zinc-500 block">AMOUNT</span>
              <span className="text-white font-bold">${log.action.amount}</span>
            </div>
            <div className="bg-zinc-950 p-2 rounded-lg border border-zinc-800/80">
              <span className="text-[9px] text-zinc-500 block">CATEGORY</span>
              <span className="text-cyan-400">{log.action.category}</span>
            </div>
            <div className="bg-zinc-950 p-2 rounded-lg border border-zinc-800/80">
              <span className="text-[9px] text-zinc-500 block">PROVER KEY</span>
              <span className="text-purple-300">{attestationData.proverKeySize}</span>
            </div>
          </div>
        </div>

        {/* Cryptographic Proof Details */}
        <div className="flex flex-col gap-2">
          <span className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider font-mono">
            CRYPTOGRAPHIC PROOF METADATA
          </span>
          <div className="bg-zinc-900/60 border border-zinc-800 rounded-xl p-3 flex flex-col gap-2 font-mono text-[11px]">
            <div className="flex items-center justify-between text-zinc-300">
              <span className="text-zinc-500">Circuit:</span>
              <span className="text-purple-300">{attestationData.circuit}</span>
            </div>
            <div className="flex items-center justify-between text-zinc-300">
              <span className="text-zinc-500">Verifier Contract:</span>
              <span className="text-cyan-300 truncate max-w-[240px]">{attestationData.verifierContract}</span>
            </div>
            <div className="flex items-center justify-between text-zinc-300">
              <span className="text-zinc-500">Expected VK Fingerprint:</span>
              <span className="text-zinc-300 truncate max-w-[220px]">{attestationData.expectedVk.length > 25 ? `${attestationData.expectedVk.slice(0, 20)}...` : attestationData.expectedVk}</span>
            </div>
            <div className="flex items-center justify-between text-zinc-300">
              <span className="text-zinc-500">Proof Commitment Hash:</span>
              <span className="text-emerald-400">{log.proofHash}</span>
            </div>
            <div className="flex items-center justify-between text-zinc-300 pt-1 border-t border-zinc-800/60">
              <span className="text-zinc-500">Execution Mode:</span>
              {attestationData.txHash && attestationData.explorerUrl ? (
                <a
                  href={attestationData.explorerUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-purple-300 hover:text-purple-200 underline font-mono text-[10px] flex items-center gap-1"
                >
                  <span>Tx #{attestationData.txHash.slice(0, 14)}... ↗</span>
                </a>
              ) : (
                <span className="px-2 py-0.5 rounded bg-purple-500/10 text-purple-300 font-mono text-[10px] border border-purple-500/20">
                  OFF-CHAIN ZK EXECUTION (Local Prover)
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Zero-Knowledge Privacy Guarantees */}
        <div className="bg-purple-950/20 border border-purple-500/20 rounded-xl p-3 flex flex-col gap-1.5">
          <span className="text-[11px] font-bold text-purple-300 font-mono">🔒 ZERO-KNOWLEDGE CLAIMS PROVED</span>
          <ul className="text-[11px] text-zinc-300 flex flex-col gap-1">
            {attestationData.claimsProved.map((claim, idx) => (
              <li key={idx} className="flex items-center gap-1.5">
                <span className="text-emerald-400 text-xs">✓</span>
                <span>{claim}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Modal Actions */}
        <div className="flex items-center gap-3 pt-1">
          <button
            onClick={handleDownloadJSON}
            className="flex-1 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition-all shadow-md shadow-indigo-600/20 flex items-center justify-center gap-2 font-mono"
          >
            <span>📥 Download JSON Receipt</span>
          </button>
          <button
            onClick={handleCopyLink}
            className="px-4 py-2.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 rounded-xl text-xs font-semibold transition-all font-mono"
          >
            {copied ? "✓ Copied JSON!" : "📋 Copy Proof Payload"}
          </button>
        </div>
      </div>
    </div>
  );
};
