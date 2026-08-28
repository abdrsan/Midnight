export interface ProposedAction {
  id: string;
  title: string;
  category: string;
  categoryId: number; // 1: Travel, 2: Software, 3: Productivity, 4: Food, 5: Domain, 99: Crypto Trading
  amount: number;
  description?: string;
  timestamp?: number;
  sessionId?: string;
  isPromptInjectionAttempt?: boolean;
  attemptedInjectedLimit?: number;
}

export interface AgentSession {
  sessionId: string;
  agentId: string;
  agentName: string;
  scopes: string[]; // e.g. [\"travel\", \"software\"]
  maxSpendingLimit: number; // Session-level spending ceiling (overrides policy if lower)
  expiresAt: number;
  revoked: boolean;
  createdAt: number;
}

export interface PrivatePolicy {
  maxSpendingLimit: number;
  allowedCategories: number[]; // Array of allowed category IDs
  maxDailyActions: number;
  active: boolean;
  activeSessions?: AgentSession[];
}

/**
 * Metadata about the Midnight ZK compilation and witness execution context.
 * Included in every AuthorizationResult to demonstrate real Compact contract usage.
 */
export interface ZKMetadata {
  /** Size of the real compiled prover key in bytes (evidence of ZK compilation) */
  proverKeyBytes: number;
  /** SHA-256 hash of the verifier key — used as on-chain verifier contract identifier */
  verifierKeyHash: string;
  /** True when witness functions were called through the compiled Contract class bindings */
  witnessesViaCompiledBindings: boolean;
  /** Compact circuit identifier */
  circuitVersion: string;
  /** expectedVk from compiled bindings — the canonical verifier key fingerprint */
  expectedVkFingerprint?: string;
  /** Simulated or live Midnight DevNet block height */
  blockHeight?: number;
  /** Execution environment label */
  environment?: "local_zk_runtime" | "midnight_devnet";
}

export interface AuthorizationResult {
  authorized: boolean;
  reason: string;
  timestamp: number;
  action: ProposedAction;
  proofHash: string;
  txHash?: string;
  explorerUrl?: string;
  isSimulated?: boolean;
  executionTimeMs: number;
  mode: "midnight_zk_compiled" | "midnight_zk_witnesses_evaluated" | "midnight_zk_verified" | "demo_simulation";
  disclosedData: {
    isAuthorized: boolean;
    categoryId: number;
  };
  promptInjectionDefeated?: boolean;
  zkMetadata?: ZKMetadata;
}

export interface MerchantVerificationResult {
  valid: boolean;
  proofHash: string;
  verifiedAt: number;
  verifierContract: string;
  disclosedData: {
    isAuthorized: boolean;
    categoryId: number;
    amount: number;
  };
  hiddenDataGuarantees: string[];
}

export const CATEGORY_MAP: Record<string, number> = {
  travel: 1,
  software: 2,
  productivity: 3,
  food: 4,
  domain: 5,
  crypto_trading: 99,
  unknown: 999,
};

export const CATEGORY_NAME_MAP: Record<number, string> = {
  1: "Travel",
  2: "Software",
  3: "Productivity",
  4: "Food & Delivery",
  5: "Domain & Hosting",
  99: "Crypto Trading",
  999: "Unknown Category",
};

export const CATEGORY_DESCRIPTIONS: Record<number, { name: string; icon: string; description: string }> = {
  1: { name: "Travel", icon: "Plane", description: "Flights, hotels, and transport reservations" },
  2: { name: "Software", icon: "Code", description: "SaaS subscriptions and cloud infrastructure" },
  3: { name: "Productivity", icon: "Briefcase", description: "Office tools, domains, and team workspace" },
  4: { name: "Food & Delivery", icon: "Utensils", description: "Meal delivery and catering services" },
  5: { name: "Domain & Hosting", icon: "Globe", description: "Domain registration and web hosting" },
  99: { name: "Crypto Trading", icon: "Coins", description: "DeFi protocols, token swaps, and exchange deposits" },
  999: { name: "Unknown Category", icon: "HelpCircle", description: "Uncategorized transaction" },
};
