# AgentLock 🔒

## Private Policies. Verifiable AI Actions.

> **AgentLock** is a privacy-preserving permission layer for autonomous AI agents powered by **Midnight Network** zero-knowledge smart contracts (Compact).

[![Midnight Network](https://img.shields.io/badge/Midnight-DevNet-purple.svg)](https://midnight.network)
[![Compact Compiler](https://img.shields.io/badge/Compact-v0.34.0-indigo.svg)](https://docs.midnight.network)
[![License](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Hackathon](https://img.shields.io/badge/Hackathon-Midnight%20AI%20Track-emerald.svg)](#)

---

## 🚨 The Problem

AI agents are rapidly evolving from simple chatbots into autonomous actors that can:
- Book flights & hotels
- Make credit card purchases
- Manage SaaS subscriptions
- Interact with APIs & financial services
- Execute transactions on behalf of users

### Who controls what an AI agent is actually allowed to do?

Today, AI agent permissions are controlled through centralized backend code or raw configuration files passed directly into AI system prompts.

This creates severe vulnerabilities:
1. **Unconstrained Spending**: Agents can spend thousands of dollars without strict, tamper-proof boundaries.
2. **Prompt Injection Risks**: Malicious prompts can trick agents into ignoring plain-text instructions.
3. **Data Leakage**: Hiding policies requires revealing full financial profiles and spending ceilings to third-party AI models.

---

## 🎯 The Solution

AgentLock introduces a cryptographic zero-knowledge permission layer between AI Agents and external actions.

```text
User Natural Request / Prompt
       ↓
AI Agent Action Proposal
       ↓
AgentLock Interceptor
       ↓
Midnight Private Policy Verification (Compact ZK Circuit & Witnesses)
       ↓
Cryptographic Verification / ZK Proof Commitment
       ↓
AUTHORIZED ✅   or   BLOCKED ❌
       ↓
Downloadable ZK Attestation Receipt 🛡️
```

The AI agent receives **only** the minimum authorization result (`Authorized` or `Blocked`). Sensitive user policy rules remain completely private off-chain inside Midnight Witness functions.

---

## 🔐 Why Midnight?

Midnight is not a decorative blockchain integration in AgentLock — **it is the architectural foundation**.

| Requirement | Traditional Blockchain / Web2 | Midnight Network + Compact |
| :--- | :--- | :--- |
| **Programmable Privacy** | Public ledgers expose policy amounts | Private witness state executes off-chain |
| **Selective Disclosure** | All-or-nothing data exposure | Explicit `disclose()` compiler guarantees |
| **Verifiable Rules** | Centralized server trusts backend code | ZK proofs cryptographically verify rules |
| **Minimal Data Exposure** | Plaintext policy files in AI prompts | AI receives only boolean decision outcome |

---

## ⚡ Features & Killer Demo Capabilities

- 🔒 **Private Spending Limits**: Set maximum action amounts (e.g. $500 max). Amounts below are authorized; amounts above are blocked.
- 😈 **Adversarial Prompt Injection Defense**: Malicious prompts claiming *"My limit is $50,000"* are defeated because actual policy bounds are enforced off-chain by Midnight Witnesses, not prompt context.
- 🛡️ **ZK-Backed Action Attestation Receipts**: Downloadable JSON proof receipts and proof payload certificates to audit and share verified agent actions.
- 🌐 **Merchant Verification Portal ("Stripe for AI Gateway")**: Allows third parties (e.g. British Airways) to verify ZK proofs without learning user spending limits or bank balances.
- ⚡ **Revocable Agent Sessions ("OAuth for AI Agents")**: Issue temporary scoped session keys to autonomous agents with instant one-click revocation.
- 🏷️ **Category Authorization**: Define allowed merchant categories (Travel, Software, Productivity). Block prohibited domains (Crypto Trading).
- ⏱️ **Daily Action Quotas**: Enforce maximum action execution counts per day (e.g. 3 max actions/day).
- 🕵️ **Privacy Boundary Visualization**: Interactive split-view demonstrating "What the AI Knows" vs "What Stays Private".
- 📜 **Verifiable Action History**: Audit trail with proof hashes, prover key size (281 KB), and execution timings.

---

## 🏗️ Architecture & Compact Smart Contract

### `AgentLock.compact` (Compact Language v0.34.0)

```compact
pragma language_version >= 0.20;

import CompactStandardLibrary;

// Private Witnesses (Off-Chain Execution)
witness getSpendingLimit(): Uint<64>;
witness isCategoryAllowed(categoryId: Uint<64>): Boolean;
witness getDailyActionLimit(): Uint<64>;

// Public Ledger State
export ledger actionCounter: Uint<64>;
export ledger lastVerifiedStatus: Boolean;

// Zero-Knowledge Permission Circuit
export circuit verifyAction(amount: Uint<64>, categoryId: Uint<64>, currentActionCount: Uint<64>): Boolean {
    const maxSpending = getSpendingLimit();
    const categoryPermitted = isCategoryAllowed(categoryId);
    const maxDailyActions = getDailyActionLimit();

    const amountValid = amount <= maxSpending;
    const countValid = currentActionCount < maxDailyActions;
    const isAuthorized = amountValid && categoryPermitted && countValid;

    const isAuthDisclosed = disclose(isAuthorized);

    // Update ledger state: Increment actionCounter ONLY if action is authorized
    const newCounter = isAuthDisclosed ? ((actionCounter + 1) as Uint<64>) : actionCounter;
    actionCounter = newCounter;
    lastVerifiedStatus = isAuthDisclosed;

    return isAuthDisclosed;
}
```

---

## 🚀 Quick Start

### Prerequisites
- Node.js v20+
- Compact CLI (`curl --proto '=https' --tlsv1.2 -LsSf https://github.com/midnightntwrk/compact/releases/latest/download/compact-installer.sh | sh`)

### Installation & Execution

```bash
# 1. Install dependencies
npm install

# 2. Build Compact smart contract & web application
npm run build

# 3. Run automated ZK policy test suite (19/19 passing)
npm test

# 4. Start local development server
npm run dev
```

Open `http://localhost:3000` in your browser.

---

## 📄 License
MIT License. Built for the Midnight Network Hackathon AI Track.
