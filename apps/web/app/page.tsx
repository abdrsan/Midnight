"use client";

import React, { useState, useEffect } from "react";
import { Header } from "../components/Header";
import { DemoBar } from "../components/DemoBar";
import { AgentPanel } from "../components/AgentPanel";
import { PolicyPanel } from "../components/PolicyPanel";
import { PrivacySplitView } from "../components/PrivacySplitView";
import { ActionHistory } from "../components/ActionHistory";
import { VerificationModal } from "../components/VerificationModal";
import { MerchantPortal } from "../components/MerchantPortal";
import { SessionManager } from "../components/SessionManager";
import { AgentLockSDK } from "../../../packages/agentlock-sdk/src/index";
import {
  ProposedAction,
  AuthorizationResult,
  PrivatePolicy,
  AgentSession,
  MerchantVerificationResult,
} from "../../../packages/agentlock-sdk/src/types";

export default function Home() {
  const [sdk] = useState(() => new AgentLockSDK());
  const [policy, setPolicy] = useState<PrivatePolicy>(() => sdk.getPolicy());
  const [actionCount, setActionCount] = useState(0);
  const [sessions, setSessions] = useState<AgentSession[]>([]);
  const [logs, setLogs] = useState<AuthorizationResult[]>([]);

  // Verification Modal State
  const [currentAction, setCurrentAction] = useState<ProposedAction | null>(null);
  const [currentResult, setCurrentResult] = useState<AuthorizationResult | null>(null);
  const [verificationStep, setVerificationStep] = useState<number>(0);
  const [isVerifying, setIsVerifying] = useState<boolean>(false);

  useEffect(() => {
    setActionCount(sdk.getActionCount());
    setSessions(sdk.getSessions());
    setLogs(sdk.getAuditLog());
  }, [sdk]);

  const handleUpdatePolicy = (updated: Partial<PrivatePolicy>) => {
    sdk.updatePolicy(updated);
    setPolicy(sdk.getPolicy());
  };

  const handleResetActionCount = () => {
    sdk.resetActionCount();
    setActionCount(sdk.getActionCount());
  };

  const handleRevokeSession = (sessionId: string) => {
    sdk.revokeSession(sessionId);
    setSessions(sdk.getSessions());
  };

  const handleCreateSession = (session: Omit<AgentSession, "createdAt">) => {
    sdk.createSession(session);
    setSessions(sdk.getSessions());
  };

  const handleVerifyMerchantProof = (proofHash: string): MerchantVerificationResult | null => {
    if (!currentAction) return null;
    return sdk.verifyMerchantProof(proofHash, currentAction);
  };

  const handleProposeAction = async (action: ProposedAction) => {
    setIsVerifying(true);
    setCurrentAction(action);
    setCurrentResult(null);
    setVerificationStep(1); // Step 1: Intercepted

    try {
      // Step 2: Witness execution
      await new Promise((resolve) => setTimeout(resolve, 400));
      setVerificationStep(2);

      // Step 3: ZK Circuit evaluation
      await new Promise((resolve) => setTimeout(resolve, 500));
      setVerificationStep(3);

      // Execute actual AgentLock SDK verify
      const result = await sdk.verify(action);

      // Step 4: Display final outcome
      await new Promise((resolve) => setTimeout(resolve, 500));
      setCurrentResult(result);
      setVerificationStep(4);
      setActionCount(sdk.getActionCount());
      setSessions(sdk.getSessions());
      setLogs(sdk.getAuditLog());
    } catch (err: any) {
      console.error("AgentLock Verification Error:", err);
      setCurrentResult({
        authorized: false,
        reason: `Verification Error: ${err?.message || "Unexpected exception during proof evaluation"}`,
        timestamp: Date.now(),
        action,
        proofHash: "0x000000000000000000000000000000000000000000",
        executionTimeMs: 0,
        mode: "demo_simulation",
        disclosedData: { isAuthorized: false, categoryId: action.categoryId },
      });
      setVerificationStep(4);
    } finally {
      setIsVerifying(false);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col font-sans selection:bg-indigo-500 selection:text-white bg-grid-pattern relative">
      {/* Top Header */}
      <Header isProtected={policy.active && (sessions.length === 0 || sessions.some((s) => !s.revoked))} />

      {/* Main Container */}
      <main className="max-w-7xl mx-auto w-full px-4 sm:px-6 py-8 flex flex-col gap-8 flex-1 relative z-10">
        {/* Judge Demo Banner */}
        <DemoBar onTriggerScenario={handleProposeAction} isVerifying={isVerifying} />

        {/* Core Workspace Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left Column: AI Agent Interface */}
          <div className="lg:col-span-7 flex flex-col gap-8">
            <AgentPanel onProposeAction={handleProposeAction} isVerifying={isVerifying} />
            {/* Merchant Verification Portal */}
            <MerchantPortal lastResult={currentResult} onVerifyProof={handleVerifyMerchantProof} />
          </div>

          {/* Right Column: Private Policy & Session Controls */}
          <div className="lg:col-span-5 flex flex-col gap-8">
            <PolicyPanel
              policy={policy}
              onUpdatePolicy={handleUpdatePolicy}
              actionCount={actionCount}
              onResetActionCount={handleResetActionCount}
            />
            {/* Revocable Agent Sessions */}
            <SessionManager
              sessions={sessions}
              onRevokeSession={handleRevokeSession}
              onCreateSession={handleCreateSession}
            />
          </div>
        </div>

        {/* Privacy Boundary Visualization */}
        <PrivacySplitView lastAction={currentAction} lastResult={currentResult} policy={policy} />

        {/* Action History & Audit Log */}
        <ActionHistory logs={logs} />
      </main>

      {/* Footer */}
      <footer className="border-t border-white/10 bg-zinc-950/90 backdrop-blur-md py-6 px-6 text-center text-xs text-zinc-500 font-mono relative z-10">
        AgentLock 🔒 — Private Policies. Verifiable AI Actions. Powered by Midnight Network ZK Smart Contracts.
      </footer>

      {/* Live Verification Modal */}
      <VerificationModal
        action={currentAction}
        result={currentResult}
        step={verificationStep}
        onClose={() => {
          setVerificationStep(0);
          setCurrentAction(null);
          setCurrentResult(null);
        }}
      />
    </div>
  );
}
