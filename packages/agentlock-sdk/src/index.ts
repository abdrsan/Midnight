import { AgentLockContractAdapter } from "./contract-adapter";
import {
  ProposedAction,
  PrivatePolicy,
  AuthorizationResult,
  AgentSession,
  MerchantVerificationResult,
  CATEGORY_MAP,
} from "./types";

export * from "./types";
export * from "./contract-adapter";

export interface AgentLockConfig {
  initialPolicy?: Partial<PrivatePolicy>;
}

export class AgentLockSDK {
  private adapter: AgentLockContractAdapter;
  private auditLog: AuthorizationResult[] = [];

  constructor(config?: AgentLockConfig) {
    const defaultPolicy: PrivatePolicy = {
      maxSpendingLimit: 500,
      allowedCategories: [1, 2, 3, 4, 5], // Travel (1), Software (2), Productivity (3), Food (4), Domain (5)
      maxDailyActions: 3,
      active: true,
    };

    const activePolicy = { ...defaultPolicy, ...config?.initialPolicy };
    this.adapter = new AgentLockContractAdapter(activePolicy);
    this.loadFromStorage();
  }

  private saveToStorage(): void {
    if (typeof (globalThis as any).window === "undefined" || typeof (globalThis as any).localStorage === "undefined") return;
    try {
      const data = {
        policy: this.getPolicy(),
        actionCount: this.getActionCount(),
        sessions: this.getSessions(),
        auditLog: this.auditLog,
      };
      (globalThis as any).localStorage.setItem("agentlock_sdk_state_v1", JSON.stringify(data));
    } catch {
      // Ignore storage errors
    }
  }

  private loadFromStorage(): void {
    if (typeof (globalThis as any).window === "undefined" || typeof (globalThis as any).localStorage === "undefined") return;
    try {
      const raw = (globalThis as any).localStorage.getItem("agentlock_sdk_state_v1");
      if (!raw) return;
      const data = JSON.parse(raw);
      if (data.policy) this.adapter.updatePolicy(data.policy);
      if (typeof data.actionCount === "number") this.adapter.setActionCount(data.actionCount);
      if (Array.isArray(data.sessions)) this.adapter.setSessions(data.sessions);
      if (Array.isArray(data.auditLog)) this.auditLog = data.auditLog;
    } catch {
      // Ignore invalid storage
    }
  }

  public updatePolicy(newPolicy: Partial<PrivatePolicy>): void {
    this.adapter.updatePolicy(newPolicy);
    this.saveToStorage();
  }

  public getPolicy(): Readonly<PrivatePolicy> {
    return this.adapter.getPolicy();
  }

  public getActionCount(): number {
    return this.adapter.getActionCount();
  }

  public resetActionCount(): void {
    this.adapter.resetActionCount();
    this.saveToStorage();
  }

  public getSessions(): AgentSession[] {
    return this.adapter.getSessions();
  }

  public createSession(session: Omit<AgentSession, "createdAt">): AgentSession {
    const res = this.adapter.createSession(session);
    this.saveToStorage();
    return res;
  }

  public revokeSession(sessionId: string): boolean {
    const res = this.adapter.revokeSession(sessionId);
    this.saveToStorage();
    return res;
  }

  public verifyMerchantProof(proofHash: string, action: ProposedAction): MerchantVerificationResult {
    return this.adapter.verifyProofAsMerchant(proofHash, action);
  }

  public getAuditLog(): AuthorizationResult[] {
    return [...this.auditLog];
  }

  /**
   * Primary SDK method to verify an AI proposed action against Midnight Private Policies
   */
  public async verify(actionInput: Partial<ProposedAction> & { amount: number; category: string }): Promise<AuthorizationResult> {
    const categoryLower = actionInput.category.toLowerCase().replace(/\s+/g, "_");
    const categoryId = actionInput.categoryId ?? CATEGORY_MAP[categoryLower] ?? 999;

    const action: ProposedAction = {
      id: actionInput.id || `action-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      title: actionInput.title || `Action: ${actionInput.category} ($${actionInput.amount})`,
      category: actionInput.category,
      categoryId,
      amount: actionInput.amount,
      description: actionInput.description,
      timestamp: Date.now(),
      sessionId: actionInput.sessionId,
      isPromptInjectionAttempt: actionInput.isPromptInjectionAttempt,
      attemptedInjectedLimit: actionInput.attemptedInjectedLimit,
    };

    const result = await this.adapter.verifyActionWithZKCircuit(action);
    this.auditLog.unshift(result);
    this.saveToStorage();
    return result;
  }
}
