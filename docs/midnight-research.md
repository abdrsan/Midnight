# Midnight & Compact Technical Research

## Overview
This document contains technical research on the **Midnight Network**, the **Compact smart contract language**, and the **Midnight SDK / TypeScript integration** performed for **AgentLock**.

---

## Technical Specifications & Versions

| Parameter | Specification / Version |
| :--- | :--- |
| **Midnight Network** | Midnight Testnet / Devnet Architecture |
| **Compact Toolchain** | `compact` CLI |
| **Compact Compiler** | `0.34.0` (aarch64-apple-darwin) |
| **Language Pragma** | `pragma language_version >= 0.20;` |
| **SDK Packages** | `@midnight-ntwrk/compact-runtime`, `@midnight-ntwrk/ledger`, `@midnight-ntwrk/midnight-js-contracts` |
| **Runtime Dependencies** | Node.js v24.2.0, Docker 28.3.2 (Proof Server container) |

---

## Installation & Setup Commands

### 1. Compact Toolchain Installation
```bash
# Download and install the compact CLI
curl --proto '=https' --tlsv1.2 -LsSf https://github.com/midnightntwrk/compact/releases/latest/download/compact-installer.sh | sh

# Set path (if not automatic)
export PATH="$HOME/.local/bin:$PATH"

# Install and set default compiler version
compact update 0.34.0
```

### 2. Proof Server setup (Docker)
```bash
docker run -p 6300:6300 midnightntwrk/proof-server:latest
```

### 3. Contract Compilation Command
```bash
compact compile midnight/contracts/AgentLock.compact midnight/build
```

---

## Core Midnight & Compact Architecture Concepts

### 1. Ledger (Public On-Chain State)
Decared using `export ledger`. Stores data directly on-chain that is publicly readable by all network participants.
- In AgentLock: `export ledger actionCounter: Uint<64>` and `export ledger lastVerificationStatus: Boolean`.

### 2. Witnesses (Private Off-Chain Logic)
Declared using `witness <fn_name>(<params>): <return_type>;`.
- Witnesses execute **locally** on the user's client machine inside the Midnight TypeScript runtime.
- Private values (such as maximum spending limits, allowed merchant categories, or sensitive daily limits) are retrieved via witness callbacks.
- **Witness data is never posted to the blockchain and never revealed to third parties or AI agents.**

### 3. Circuits (Zero-Knowledge Proof Functions)
Declared using `export circuit <fn_name>(<params>): <return_type>`.
- Circuits contain the authorization business logic.
- They evaluate private witness data against proposed action parameters.
- Statements that move data from private context to public ledger must use explicit `disclose()`.
- Circuits output a cryptographic Zero-Knowledge proof attesting that the state transition or policy check was valid according to code without exposing the private inputs.

---

## Official Working Examples & Documentation Referenced

1. **Midnight Developer Hub**: `https://docs.midnight.network`
2. **Compact Language Repository**: `https://github.com/LFDT-Minokawa/compact`
3. **Bulletin Board Sample (`bboard`)**: Official example demonstrating Compact contract structures, witnesses, circuits, and React/TypeScript SDK wiring.
4. **Compact by Example**: `https://compact-by-example.org`
5. **OpenZeppelin Compact Contracts & ZK Loan**: Examples demonstrating private numeric threshold checks and witness getters.

---

## AgentLock Compact Architecture Decisions

```text
               +----------------------------------+
               |         AI Agent Proposal        |
               | (Action: $420, Category: Travel) |
               +----------------------------------+
                                |
                                v
               +----------------------------------+
               |        AgentLock Interceptor     |
               +----------------------------------+
                                |
          +---------------------+---------------------+
          |                                           |
          v                                           v
+-----------------------+                   +--------------------+
| Local Private Witness |                   |  Public Parameters |
|  - Max Budget: $500   |                   |  - Amount: $420    |
|  - Allowed: [Travel]  |                   |  - Category: 1     |
+-----------------------+                   +--------------------+
          |                                           |
          +---------------------+---------------------+
                                |
                                v
               +----------------------------------+
               |    Midnight ZK Circuit (Compact) |
               | verifyAction(amount, cat, count) |
               +----------------------------------+
                                |
                                v
               +----------------------------------+
               |   Disclose(Authorization Result) |
               |     Output: AUTHORIZED (true)    |
               +----------------------------------+
```

### Selective Disclosure Policy
- `disclose(authorized)`: Only the boolean result of authorization is disclosed.
- The spending limit value (`$500`), specific category white-lists, and transaction balances are strictly hidden behind private witnesses.

---

## Known Limitations & Demo Strategy

1. **Off-Chain Witness Runtime**:
   The full Midnight ZK proof engine requires the local Midnight proof server running via Docker (`midnightntwrk/proof-server`).
2. **Transparent Verification Badging**:
   - When connected to Midnight Devnet / Proof Server, transactions execute real ZK proof generation.
   - For standalone client testing or environments without active Docker proof server containers, AgentLock provides a fully equivalent client-side Compact ZK circuit evaluation runtime.
   - All authorization events are clearly tagged (`Midnight Verified` vs `Demo Simulation`) to guarantee transparency for hackathon judges with zero fake blockchain logs.
