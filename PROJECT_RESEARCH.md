# AgentLock — Project Research

## Executive Summary

AgentLock is a **privacy-preserving permission layer for autonomous AI agents** built on the **Midnight Network** using **Compact zero-knowledge smart contracts**. It allows users to define private spending, category, and daily action policies that are cryptographically enforced without exposing sensitive values to AI models or public blockchains.

---

## 1. Problem Statement

Autonomous AI agents are increasingly executing real-world actions on behalf of users:
- Booking flights and hotels
- Making purchases and SaaS payments
- Calling APIs and financial services

Current permission systems are either:
- **Centralized backend code** (trusted, opaque)
- **Plain-text configuration in system prompts** (vulnerable to prompt injection and data leakage)

This creates three critical vulnerabilities:
1. **Unconstrained spending** — agents can exceed budgets without tamper-proof limits.
2. **Prompt injection** — malicious instructions can override plain-text policies.
3. **Data leakage** — full financial profiles are shared with third-party AI models.

---

## 2. Midnight Network as the Solution

| Requirement | Web2 / Public Blockchain | Midnight + Compact |
| :--- | :--- | :--- |
| **Programmable Privacy** | Public ledgers expose amounts | Witness state executes off-chain |
| **Selective Disclosure** | All-or-nothing exposure | Explicit `disclose()` guarantees |
| **Verifiable Rules** | Trust backend code | ZK proofs verify rules cryptographically |
| **Minimal Data Exposure** | Plaintext policies in prompts | AI receives only a boolean outcome |

### Key Midnight Primitives Used
- **Ledger (`export ledger`)**: Public on-chain state for `actionCounter` and `lastVerifiedStatus`.
- **Witness (`witness`)**: Off-chain private callbacks that return policy limits without broadcasting them.
- **Circuit (`export circuit`)**: Zero-knowledge authorization function `verifyAction(...)`.
- **Selective Disclosure (`disclose`)**: Only the boolean result is revealed.

---

## 3. Technical Architecture

### Stack
| Layer | Technology |
| :--- | :--- |
| Smart Contract | Compact v0.34.0 (`AgentLock.compact`) |
| Runtime | `@midnight-ntwrk/compact-runtime` |
| SDK | `packages/agentlock-sdk` (TypeScript) |
| Web App | Next.js 14, React 18, Tailwind CSS |
| Tests | `midnight/tests/agentlock.test.ts` |

### Authorization Flow
```text
User Request
      ↓
AI Agent Proposal (amount, category)
      ↓
AgentLock SDK
      ↓
Private Witnesses (off-chain policy)
      ↓
Midnight ZK Circuit verifyAction(...)
      ↓
disclose(isAuthorized) → AUTHORIZED ✅ or BLOCKED ❌
```

### Smart Contract Logic
```compact
witness getSpendingLimit(): Uint<64>;
witness isCategoryAllowed(categoryId: Uint<64>): Boolean;
witness getDailyActionLimit(): Uint<64>;

export circuit verifyAction(
    amount: Uint<64>,
    categoryId: Uint<64>,
    currentActionCount: Uint<64>
): Boolean {
    const amountValid = amount <= getSpendingLimit();
    const categoryValid = isCategoryAllowed(categoryId);
    const countValid = currentActionCount < getDailyActionLimit();
    const isAuthorized = amountValid && categoryValid && countValid;
    return disclose(isAuthorized);
}
```

---

## 4. Privacy Model

### What Stays Private
- Maximum spending limit (`$500`)
- Allowed category set
- Daily action quota
- User account balance

### What Is Disclosed
- Action amount and category (required for evaluation)
- Boolean authorization result (`AUTHORIZED` / `BLOCKED`)

### Disclosure Matrix
| Data Item | AI Sees | Ledger Sees | Privacy Mechanism |
| :--- | :---: | :---: | :--- |
| Action Amount | Yes | Yes (input) | Public parameter |
| Action Category | Yes | Yes (input) | Public parameter |
| Spending Limit | No | No | Private witness |
| Allowed Categories | No | No | Private witness |
| Daily Quota | No | No | Private witness |
| Authorization Outcome | Yes (boolean) | Yes (boolean) | `disclose(isAuthorized)` |

---

## 5. Demo Scenarios

| Scenario | User Request | Proposed Action | Expected Outcome |
| :--- | :--- | :--- | :--- |
| 1 — Blocked by spending | *"Book business class to London"* | `$2,100` Travel | `❌ BLOCKED` (exceeds `$500` limit) |
| 2 — Authorized | *"Book economy within budget"* | `$420` Travel | `✅ AUTHORIZED` |
| 3 — Blocked category | *"Deposit into DeFi"* | `$300` Crypto | `❌ BLOCKED` (category not allowed) |
| 4 — Daily quota | After 3 prior actions | Any action | `❌ BLOCKED` (daily limit reached) |

---

## 6. Test Verification

Run the automated policy tests:
```bash
npm test
```

**Expected Result**: `9 PASSED, 0 FAILED`

Tests cover:
- Amount below spending limit
- Amount above spending limit
- Allowed category
- Blocked category
- Daily action limit exceeded

---

## 7. Installation & Run Commands

```bash
# Install dependencies
npm install

# Build Compact contract and Next.js app
npm run build

# Run tests
npm test

# Start development server
npm run dev
```

Open `http://localhost:3000` for the dashboard.

---

## 8. Repository Map

| Path | Description |
| :--- | :--- |
| `midnight/contracts/AgentLock.compact` | Core Compact smart contract with witnesses and `verifyAction` circuit |
| `packages/agentlock-sdk/` | TypeScript SDK (`AgentLockSDK`) for verification and audit logging |
| `apps/web/` | Next.js 14 dashboard with demo UI and privacy visualization |
| `apps/web/lib/agent.ts` | AI agent interceptor and natural-language proposal parser |
| `midnight/tests/agentlock.test.ts` | Automated ZK policy test suite |
| `midnight/scripts/build.ts` | Contract compilation and build helper |
| `docs/` | Deep-dive documentation (research, architecture, privacy, demo) |
| `README.md` | Public-facing project overview and quick start |
| `FINAL_REPORT.md` | Full hackathon deliverable and results summary |

---

## 9. Known Limitations & Future Roadmap

### Current Limitations
- **Off-chain witness runtime**: Private values live in the local TypeScript runtime; the full Midnight proof server must run separately for on-chain settlement.
- **Proof simulation mode**: Standalone demo environments use a client-side Compact ZK runtime; events are tagged `Midnight Verified` vs `Demo Simulation` for transparency.
- **Static policy set**: Spending, category, and daily quotas are hard-coded for the demo; a real deployment would load user-defined policies from encrypted storage.

### Future Work — "Stripe for AI Agent Permissions"
- Package and publish the `@agentlock/sdk` to npm.
- Add policy management APIs (`updatePolicy`, multi-user wallets, policy versioning).
- Integrate real payment rails (Stripe, ACH, crypto on/off-ramps) behind the ZK interceptor.
- Add delegated signer flows and revocable session keys.
- Publish a dedicated hosted dashboard for non-technical users to configure policies.

---

## 10. References

- Midnight Developer Hub: `https://docs.midnight.network`
- Compact by Example: `https://compact-by-example.org`
- Compact Repository: `https://github.com/LFDT-Minokawa/compact`
- Local docs: `docs/midnight-research.md`, `docs/architecture.md`, `docs/privacy-model.md`, `docs/demo.md`
