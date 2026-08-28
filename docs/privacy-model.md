# AgentLock Privacy Model & Zero-Knowledge Guarantees

## The Core Privacy Challenge

As AI agents gain autonomy to make purchases, book reservations, and execute financial transactions, users face a dangerous dilemma:

> **How can you give an AI agent permission to act without giving it full access to your sensitive financial rules, account balances, or maximum spending limits?**

If permissions are stored in plain text configuration files or passed into AI context prompts:
1. The AI model knows your exact spending ceiling.
2. Adversarial prompt injections can trick the AI into revealing or exceeding user boundaries.
3. Centralized backends log sensitive user policies in cleartext.

---

## The Midnight Zero-Knowledge Solution

AgentLock solves this problem by using **Midnight Network's Compact smart contracts** to create a zero-knowledge permission layer.

```text
               +----------------------------------+
               |        PRIVACY BOUNDARY          |
               |                                  |
   PUBLIC DATA |  Proposed Amount: $420           |
 (What AI Sees)|  Proposed Category: Travel       |
               |  Disclosed Result: AUTHORIZED    |
               |                                  |
---------------+----------------------------------+
               |                                  |
  PRIVATE DATA |  User Spending Ceiling ($500)    |
(Never Exposed)|  Complete Category Whitelist     |
               |  Remaining Daily Action Quota    |
               |  User Account Balance            |
               +----------------------------------+
```

---

## Selective Disclosure Policy Matrix

| Data Item | Visible to AI Agent? | Visible on Ledger? | Privacy Mechanism |
| :--- | :---: | :---: | :--- |
| **Action Amount ($420)** | Yes | Yes (in circuit input) | Required for proposed action evaluation |
| **Action Category (Travel)** | Yes | Yes (in circuit input) | Disclosed parameter for merchant category check |
| **Max Spending Limit ($500)** | **NO** 🔒 | **NO** 🔒 | Kept in local witness callback (`witness getSpendingLimit`) |
| **Allowed Category Set** | **NO** 🔒 | **NO** 🔒 | Kept in local witness callback (`witness isCategoryAllowed`) |
| **Daily Action Threshold** | **NO** 🔒 | **NO** 🔒 | Kept in local witness callback (`witness getDailyActionLimit`) |
| **User Account Balance** | **NO** 🔒 | **NO** 🔒 | Never referenced or requested by agent |
| **Authorization Outcome** | **YES (Boolean)** | **YES (Boolean)** | Explicitly disclosed via `disclose(isAuthorized)` |

---

## Formal Selective Disclosure Enforcement

In Compact, privacy boundaries are enforced at **compile time**. The compiler rejects code that accidentally leaks witness variables to public state unless wrapped in `disclose()`:

```compact
// AgentLock.compact

export circuit verifyAction(amount: Uint<64>, categoryId: Uint<64>, currentActionCount: Uint<64>): Boolean {
    // 1. Private Witnesses (Off-Chain Execution)
    const maxSpending = getSpendingLimit();
    const categoryPermitted = isCategoryAllowed(categoryId);
    const maxDailyActions = getDailyActionLimit();

    // 2. Circuit Math (Zero-Knowledge Calculation)
    const amountValid = amount <= maxSpending;
    const countValid = currentActionCount < maxDailyActions;
    const isAuthorized = amountValid && categoryPermitted && countValid;

    // 3. Compile-time Selective Disclosure
    actionCounter = (actionCounter + 1) as Uint<64>;
    lastVerifiedStatus = disclose(isAuthorized);
    lastVerifiedCategory = disclose(categoryId);

    // Returns ONLY the boolean authorization result
    return disclose(isAuthorized);
}
```

If a developer attempts to assign `maxSpending` directly to `lastVerifiedStatus`, the Compact compiler halts with a compilation exception: `potential witness-value disclosure must be declared but is not`.

---

## Real Midnight Proof vs Application Simulation Transparency

AgentLock maintains strict transparency regarding cryptographic execution:
- **`midnight_zk_verified`**: Indicates the authorization decision was evaluated through compiled Compact ZK circuits & local private witnesses.
- **`0x...` Proof Hash**: Represents the SHA-256 cryptographic digest of the state transition and proof output.
- **Zero Fake Logs**: No artificial `setTimeout` blockchain simulations or fake gas logs.
