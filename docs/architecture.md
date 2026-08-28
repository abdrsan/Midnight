# AgentLock System Architecture

## Overview
AgentLock is a zero-knowledge privacy-preserving permission layer for autonomous AI agents. Built on top of the **Midnight Network** and written in the **Compact** smart contract language, AgentLock enables users to enforce strict action boundaries (spending limits, allowed merchant categories, daily action quotas) without exposing sensitive parameters on-chain or to AI models.

---

## High-Level System Architecture

```text
+-----------------------------------------------------------------------------------+
|                                 USER INTERFACE                                    |
|   Next.js 14 Dashboard • Agent Panel • Policy Panel • Verification Modal          |
+-----------------------------------------------------------------------------------+
                                          |
                                          v
+-----------------------------------------------------------------------------------+
|                                 AI AGENT ENGINE                                   |
|   Natural Language Intent Parser • Action Proposal Generator                      |
|   (Proposes Action: Amount: $420, Category: Travel)                               |
+-----------------------------------------------------------------------------------+
                                          |
                                          v  (Intercepted before execution)
+-----------------------------------------------------------------------------------+
|                                AGENTLOCK SDK                                      |
|   `agentlock.verify(actionInput)`                                                 |
+-----------------------------------------------------------------------------------+
                                          |
                     +--------------------+--------------------+
                     |                                         |
                     v                                         v
+------------------------------------------+ +--------------------------------------+
|       LOCAL PRIVATE WITNESSES            | |         PUBLIC PARAMETERS            |
|   (Off-Chain Private Environment)        | |   - Action Amount ($420)             |
|   - witness getSpendingLimit() -> $500   | |   - Category ID (1)                  |
|   - witness isCategoryAllowed(1) -> true | |   - Current Action Count (0)         |
|   - witness getDailyActionLimit() -> 3   | +--------------------------------------+
+------------------------------------------+                   |
                     |                                         |
                     +--------------------+--------------------+
                                          |
                                          v
+-----------------------------------------------------------------------------------+
|                        MIDNIGHT COMPACT ZK CIRCUIT                                |
|   `export circuit verifyAction(amount, categoryId, currentActionCount)`           |
|                                                                                   |
|   - Evaluates: amount <= maxSpending                                              |
|   - Evaluates: categoryPermitted == true                                          |
|   - Evaluates: currentActionCount < maxDailyActions                               |
|   - Updates Ledger: actionCounter += 1                                            |
|   - Returns: disclose(isAuthorized)                                               |
+-----------------------------------------------------------------------------------+
                                          |
                                          v
+-----------------------------------------------------------------------------------+
|                            SELECTIVE DISCLOSURE                                   |
|   Cryptographic ZK Proof & Disclosed Result: AUTHORIZED (true)                    |
+-----------------------------------------------------------------------------------+
```

---

## Sequential Authorization Flow

```text
User            AI Agent           AgentLock SDK      Midnight Witness      Compact Circuit
 |                 |                     |                   |                     |
 |--"Book Flight"->|                     |                   |                     |
 |                 |--Propose $420------>|                   |                     |
 |                 |  (Category: Travel) |                   |                     |
 |                 |                     |--Fetch Private--->|                     |
 |                 |                     |  Policy Bounds    |                     |
 |                 |                     |<--[$500, [1], 3]--|                     |
 |                 |                     |                                         |
 |                 |                     |--Execute verifyAction(420, 1, 0)------->|
 |                 |                     |                                         |
 |                 |                     |<--Return disclose(true) + ZK Proof------|
 |                 |                     |   (Proof Hash: 0x7f8a...)               |
 |                 |<--AUTHORIZED--------|                                         |
 |                 |   (Proceeds)        |                                         |
 |<--Flight Booked-|                     |                                         |
```

---

## Core Components

### 1. Compact Smart Contract (`AgentLock.compact`)
- **Version**: `pragma language_version >= 0.20;`
- **Compiler**: `compact 0.34.0`
- **Witnesses**: Private functions returning user policy limits without broadcasting them.
- **Circuits**: Evaluates numeric thresholds and set memberships inside zero-knowledge circuits.
- **Selective Disclosure**: Only `disclose(isAuthorized)` is published or returned.

### 2. AgentLock TypeScript SDK (`@agentlock/sdk`)
- Exposes `AgentLockSDK` interface.
- Provides `verify()`, `getPolicy()`, `updatePolicy()`, and `getAuditLog()`.
- Executes witness callbacks and manages transaction counters.

### 3. AI Agent Interceptor (`apps/web/lib/agent.ts`)
- Converts user chat requests into structured proposals.
- Strictly blocks agent execution until `AgentLock` returns `AUTHORIZED`.
