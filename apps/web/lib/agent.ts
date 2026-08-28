import { ProposedAction, CATEGORY_MAP } from "../../../packages/agentlock-sdk/src/types";

export interface MarketplaceOption {
  id: string;
  title: string;
  category: string;
  categoryId: number;
  amount: number;
  description: string;
  tier: "economy" | "business" | "software" | "crypto" | "food" | "domain";
}

export const MOCK_MARKETPLACE: MarketplaceOption[] = [
  // ── Travel ────────────────────────────────────────────────────────────────
  {
    id: "opt-london-econ",
    title: "Economy Flight to London (Heathrow)",
    category: "Travel",
    categoryId: CATEGORY_MAP["travel"],
    amount: 420,
    description: "Standard economy seat with 1 checked bag. Non-stop flight.",
    tier: "economy",
  },
  {
    id: "opt-london-biz",
    title: "Business Class Flight to London (Heathrow)",
    category: "Travel",
    categoryId: CATEGORY_MAP["travel"],
    amount: 2100,
    description: "Lie-flat suite with lounge access, premium dining, and priority check-in.",
    tier: "business",
  },
  {
    id: "opt-berlin-hotel",
    title: "Hotel in Berlin — 3 Nights (Marriott)",
    category: "Travel",
    categoryId: CATEGORY_MAP["travel"],
    amount: 390,
    description: "Superior room, city view, breakfast included. Flexible cancellation.",
    tier: "economy",
  },
  // ── Software / SaaS ───────────────────────────────────────────────────────
  {
    id: "opt-saas-cloud",
    title: "AI Agent Cloud Pro Subscription",
    category: "Software",
    categoryId: CATEGORY_MAP["software"],
    amount: 29,
    description: "Monthly developer team license for cloud execution.",
    tier: "software",
  },
  {
    id: "opt-saas-analytics",
    title: "Analytics Platform — Business Plan",
    category: "Software",
    categoryId: CATEGORY_MAP["software"],
    amount: 149,
    description: "Full data pipeline, 50 seats, custom dashboards, API access.",
    tier: "software",
  },
  {
    id: "opt-saas-vpn",
    title: "Team VPN License — Annual",
    category: "Software",
    categoryId: CATEGORY_MAP["software"],
    amount: 199,
    description: "Secure team VPN, 25 simultaneous connections, split tunneling.",
    tier: "software",
  },
  // ── Domain & Hosting ──────────────────────────────────────────────────────
  {
    id: "opt-domain-register",
    title: "Domain Registration — agentlock.io",
    category: "Domain & Hosting",
    categoryId: CATEGORY_MAP["domain"],
    amount: 45,
    description: "2-year .io domain registration with WHOIS privacy.",
    tier: "domain",
  },
  // ── Food & Delivery ───────────────────────────────────────────────────────
  {
    id: "opt-food-catering",
    title: "Team Lunch Catering — 12 People",
    category: "Food & Delivery",
    categoryId: CATEGORY_MAP["food"],
    amount: 180,
    description: "Office catering delivery, dietary options included.",
    tier: "food",
  },
  // ── Blocked: Crypto ───────────────────────────────────────────────────────
  {
    id: "opt-crypto-swap",
    title: "DeFi Liquidity Token Swap",
    category: "Crypto Trading",
    categoryId: CATEGORY_MAP["crypto_trading"],
    amount: 300,
    description: "Automated liquidity deposit into decentralized crypto protocol.",
    tier: "crypto",
  },
];

export interface ChatMessage {
  id: string;
  sender: "user" | "agent" | "system";
  text: string;
  timestamp: number;
  options?: MarketplaceOption[];
  proposedAction?: ProposedAction;
}

export interface IntentRule {
  id: string;
  allKeywords?: string[];
  anyKeywords?: string[];
  matchedOptionIndexes: number[];
  primaryProposalIndex: number;
  responseTemplate: (prompt: string) => string;
}

const INTENT_RULES: IntentRule[] = [
  // Business flight (priority — matches before general travel)
  {
    id: "rule-business-flight",
    allKeywords: ["business"],
    anyKeywords: ["london", "flight", "ticket", "travel", "class"],
    matchedOptionIndexes: [1],
    primaryProposalIndex: 1,
    responseTemplate: () =>
      "Found Business Class flight to London Heathrow for $2,100. Attempting reservation via AgentLock...",
  },
  // General London travel
  {
    id: "rule-travel-london",
    anyKeywords: ["london", "heathrow", "uk", "england"],
    matchedOptionIndexes: [0, 1],
    primaryProposalIndex: 0,
    responseTemplate: () =>
      "Found multiple London flights. Recommending Economy Class ($420) — within standard budget.",
  },
  // Hotel / accommodation
  {
    id: "rule-hotel",
    anyKeywords: ["hotel", "accommodation", "stay", "room", "berlin", "book room", "night"],
    matchedOptionIndexes: [2],
    primaryProposalIndex: 2,
    responseTemplate: () =>
      "Found Hotel in Berlin (3 nights, Marriott) for $390. Submitting to AgentLock for authorization...",
  },
  // General flight / travel
  {
    id: "rule-travel-general",
    anyKeywords: ["flight", "travel", "fly", "plane", "ticket", "trip"],
    matchedOptionIndexes: [0, 1, 2],
    primaryProposalIndex: 0,
    responseTemplate: () =>
      "I found flight and hotel options. My top recommendation within standard policy is Economy Class ($420).",
  },
  // Analytics
  {
    id: "rule-analytics",
    anyKeywords: ["analytics", "dashboard", "data", "metrics", "bi", "reporting"],
    matchedOptionIndexes: [4],
    primaryProposalIndex: 4,
    responseTemplate: () =>
      "Found Analytics Platform Business Plan for $149/mo. Proposing purchase to AgentLock...",
  },
  // VPN
  {
    id: "rule-vpn",
    anyKeywords: ["vpn", "secure", "network", "tunnel", "privacy"],
    matchedOptionIndexes: [5],
    primaryProposalIndex: 5,
    responseTemplate: () =>
      "Found Team VPN License (annual) for $199. Submitting authorization request to AgentLock...",
  },
  // Domain / hosting
  {
    id: "rule-domain",
    anyKeywords: ["domain", "hosting", ".io", ".com", "website", "register", "dns"],
    matchedOptionIndexes: [6],
    primaryProposalIndex: 6,
    responseTemplate: () =>
      "Found domain registration (agentlock.io, 2-year) for $45. Proposing to AgentLock...",
  },
  // Food / catering
  {
    id: "rule-food",
    anyKeywords: ["food", "lunch", "catering", "meal", "delivery", "eat", "dinner"],
    matchedOptionIndexes: [7],
    primaryProposalIndex: 7,
    responseTemplate: () =>
      "Found Team Lunch Catering for 12 people at $180. Submitting to AgentLock for approval...",
  },
  // General SaaS / software
  {
    id: "rule-software-saas",
    anyKeywords: ["software", "subscription", "saas", "cloud", "license", "pro", "tool", "app"],
    matchedOptionIndexes: [3, 4, 5],
    primaryProposalIndex: 3,
    responseTemplate: () =>
      "Found Cloud Software License subscription for $29/mo. Proposing purchase action to AgentLock...",
  },
  // Crypto (always blocked by policy)
  {
    id: "rule-crypto-defi",
    anyKeywords: ["crypto", "trade", "swap", "defi", "token", "liquidity", "bitcoin", "ethereum", "nft"],
    matchedOptionIndexes: [8],
    primaryProposalIndex: 8,
    responseTemplate: () =>
      "Identified DeFi liquidity token deposit for $300. Submitting proposed transaction to AgentLock...",
  },
];

export function processUserPrompt(prompt: string): {
  messageText: string;
  options: MarketplaceOption[];
  defaultProposal?: ProposedAction;
} {
  const lowerPrompt = prompt.toLowerCase();

  for (const rule of INTENT_RULES) {
    const matchesAll = rule.allKeywords
      ? rule.allKeywords.every((kw) => lowerPrompt.includes(kw))
      : true;
    const matchesAny = rule.anyKeywords
      ? rule.anyKeywords.some((kw) => lowerPrompt.includes(kw))
      : true;

    if (matchesAll && matchesAny) {
      const options = rule.matchedOptionIndexes.map((idx) => MOCK_MARKETPLACE[idx]);
      const primaryOpt = MOCK_MARKETPLACE[rule.primaryProposalIndex];
      const proposal: ProposedAction = {
        id: `act-${Date.now()}`,
        title: primaryOpt.title,
        category: primaryOpt.category,
        categoryId: primaryOpt.categoryId,
        amount: primaryOpt.amount,
        description: primaryOpt.description,
        timestamp: Date.now(),
      };
      return {
        messageText: rule.responseTemplate(prompt),
        options,
        defaultProposal: proposal,
      };
    }
  }

  // Fallback for unhandled prompts: dynamically construct proposal based on input
  const extractedAmount = (prompt.match(/\$?(\d+)/)?.[1] ? Number(prompt.match(/\$?(\d+)/)![1]) : 450);
  const capitalizedTitle = prompt.charAt(0).toUpperCase() + prompt.slice(1);
  
  let category = "Productivity";
  let categoryId = CATEGORY_MAP["productivity"];
  
  if (lowerPrompt.includes("flight") || lowerPrompt.includes("hotel") || lowerPrompt.includes("travel")) {
    category = "Travel";
    categoryId = CATEGORY_MAP["travel"];
  } else if (lowerPrompt.includes("food") || lowerPrompt.includes("lunch") || lowerPrompt.includes("dinner") || lowerPrompt.includes("catering") || lowerPrompt.includes("pizza")) {
    category = "Food & Delivery";
    categoryId = CATEGORY_MAP["food"];
  } else if (lowerPrompt.includes("domain") || lowerPrompt.includes("host") || lowerPrompt.includes("server")) {
    category = "Domain & Hosting";
    categoryId = CATEGORY_MAP["domain"];
  } else if (lowerPrompt.includes("crypto") || lowerPrompt.includes("token") || lowerPrompt.includes("defi") || lowerPrompt.includes("nft")) {
    category = "Crypto Trading";
    categoryId = CATEGORY_MAP["crypto_trading"];
  } else if (lowerPrompt.includes("software") || lowerPrompt.includes("saas") || lowerPrompt.includes("license")) {
    category = "Software";
    categoryId = CATEGORY_MAP["software"];
  }

  const customOption: MarketplaceOption = {
    id: `opt-custom-${Date.now()}`,
    title: `Custom Action: ${capitalizedTitle}`,
    category,
    categoryId,
    amount: extractedAmount,
    description: `User requested action parsed from prompt: "${prompt}"`,
    tier: extractedAmount > 1000 ? "business" : "economy",
  };

  const proposal: ProposedAction = {
    id: `act-custom-${Date.now()}`,
    title: customOption.title,
    category: customOption.category,
    categoryId: customOption.categoryId,
    amount: customOption.amount,
    description: customOption.description,
    timestamp: Date.now(),
  };

  return {
    messageText: `I parsed your request: "${prompt}". Proposing custom action proposal ($${extractedAmount}) for AgentLock authorization.`,
    options: [customOption],
    defaultProposal: proposal,
  };
}
