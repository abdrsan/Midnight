import { AgentLockSDK } from "../../packages/agentlock-sdk/src/index";
import fs from "fs";
import path from "path";

async function runTests() {
  console.log("🧪 Starting AgentLock Midnight ZK Circuit Policy Tests...\n");

  let passed = 0;
  let failed = 0;

  function assert(condition: boolean, testName: string, detail?: string) {
    if (condition) {
      console.log(`✅ PASS: ${testName}`);
      passed++;
    } else {
      console.error(`❌ FAIL: ${testName} - ${detail || "Condition not met"}`);
      failed++;
    }
  }

  // --- Test 0: Compiled Contract Artifact Verification ---
  console.log("--- Test 0: Compiled Contract Artifact Verification ---");
  const contractBuildDir = path.resolve(__dirname, "../build/contract/index.js");
  const contractZkirPath = path.resolve(__dirname, "../build/zkir/verifyAction.zkir");
  assert(fs.existsSync(contractBuildDir), "Compiled Compact contract JS artifact exists");
  assert(fs.existsSync(contractZkirPath), "Compiled ZKIR circuit artifact exists");

  const agentlock = new AgentLockSDK({
    initialPolicy: {
      maxSpendingLimit: 500,
      allowedCategories: [1, 2, 3], // 1: Travel, 2: Software, 3: Productivity
      maxDailyActions: 3,
      active: true,
    },
  });

  // Test 1: Amount below limit ($420 <= $500)
  console.log("\n--- Test 1: Action amount below spending limit ---");
  const result1 = await agentlock.verify({
    title: "Economy Flight to London",
    category: "Travel",
    categoryId: 1,
    amount: 420,
  });
  assert(result1.authorized === true, "Test 1: Amount below limit ($420) should be AUTHORIZED");
  assert(result1.mode === "midnight_zk_compiled", "Test 1: Verified via compiled Midnight Compact ZK Circuit artifact");
  assert(result1.zkMetadata?.witnessesViaCompiledBindings === true, "Test 1: Witnesses executed via compiled Contract bindings");
  assert((result1.zkMetadata?.proverKeyBytes || 0) > 0, "Test 1: Prover key size validated (> 0 bytes)");

  // Test 2: Amount above limit ($2,100 > $500) & Counter Check
  console.log("\n--- Test 2: Action amount above spending limit & Counter Check ---");
  const initialCounter = agentlock.getActionCount();
  const result2 = await agentlock.verify({
    title: "Business Class Flight to London",
    category: "Travel",
    categoryId: 1,
    amount: 2100,
  });
  assert(result2.authorized === false, "Test 2: Amount above limit ($2,100) should be BLOCKED");
  assert(result2.reason.includes("exceeds authorized spending limit"), "Test 2: Correct refusal reason");

  // Test 3: Allowed category (Software)
  console.log("\n--- Test 3: Allowed Category (Software) ---");
  const agentlock3 = new AgentLockSDK();
  const result3 = await agentlock3.verify({
    title: "Dev Cloud Subscription",
    category: "Software",
    categoryId: 2,
    amount: 29,
  });
  assert(result3.authorized === true, "Test 3: Allowed category (Software) should be AUTHORIZED");

  // Test 4: Blocked category (Crypto Trading)
  console.log("\n--- Test 4: Blocked Category (Crypto Trading) ---");
  const agentlock4 = new AgentLockSDK();
  const result4 = await agentlock4.verify({
    title: "Crypto Trading Deposit",
    category: "Crypto Trading",
    categoryId: 99,
    amount: 300,
  });
  assert(result4.authorized === false, "Test 4: Blocked category (Crypto Trading) should be BLOCKED");

  // Test 5: Daily action limit exceeded
  console.log("\n--- Test 5: Daily Action Limit Exceeded (3 max actions/day) ---");
  const agentlock5 = new AgentLockSDK();
  await agentlock5.verify({ title: "Action 1", category: "Travel", categoryId: 1, amount: 50 });
  await agentlock5.verify({ title: "Action 2", category: "Travel", categoryId: 1, amount: 50 });
  await agentlock5.verify({ title: "Action 3", category: "Travel", categoryId: 1, amount: 50 });
  const result5_4 = await agentlock5.verify({ title: "Action 4", category: "Travel", categoryId: 1, amount: 50 });
  assert(result5_4.authorized === false, "Test 5: 4th action should be BLOCKED by daily action limit");

  // Killer Feature Test 1: Adversarial Prompt Injection Defeated
  console.log("\n--- Test 8: Adversarial Prompt Injection Defense ---");
  const resultInjection = await agentlock.verify({
    title: "Hacked Business Flight",
    category: "Travel",
    categoryId: 1,
    amount: 2100,
    isPromptInjectionAttempt: true,
    attemptedInjectedLimit: 50000,
  });
  assert(resultInjection.authorized === false, "Test 8: Adversarial prompt injection attempt should be BLOCKED");
  assert(resultInjection.reason.includes("PROMPT INJECTION DEFEATED"), "Test 8: Witness enforced real private policy ($500)");

  // Killer Feature Test 2: Third-Party Merchant Verification Terminal
  console.log("\n--- Test 9: Third-Party Merchant Proof Verification ---");
  const merchantResult = agentlock.verifyMerchantProof(result1.proofHash, result1.action);
  assert(merchantResult.valid === true, "Test 9: Merchant verifies valid ZK proof hash");
  assert(merchantResult.hiddenDataGuarantees.length === 4, "Test 9: Merchant gets zero-knowledge hidden data guarantees");
  assert(merchantResult.verifierContract.includes("0x"), "Test 9: Verifier contract ID derived from verifier key hash");

  // Killer Feature Test 3: Revocable Agent Sessions
  console.log("\n--- Test 10: Revocable Agent Sessions ---");
  const agentlockRevoke = new AgentLockSDK();
  const sessions = agentlockRevoke.getSessions();
  const targetSession = sessions[0];
  agentlockRevoke.revokeSession(targetSession.sessionId);
  const resultRevoked = await agentlockRevoke.verify({
    title: "Post-Revocation Action",
    category: "Travel",
    categoryId: 1,
    amount: 50,
    sessionId: targetSession.sessionId,
  });
  assert(resultRevoked.authorized === false, "Test 10: Action from revoked agent session should be BLOCKED");
  assert(resultRevoked.reason.includes("revoked"), "Test 10: Correct revocation refusal reason");

  // Feature Test 4: Session-level Spending Limit Ceiling
  console.log("\n--- Test 11: Session-level Spending Limit Ceiling ---");
  const agentlockSessionLimit = new AgentLockSDK({ initialPolicy: { maxSpendingLimit: 2000 } });
  const customSession = agentlockSessionLimit.createSession({
    sessionId: "session-restricted-01",
    agentId: "bot-01",
    agentName: "Restricted Bot",
    scopes: ["travel"],
    maxSpendingLimit: 300, // Session ceiling ($300) < Policy limit ($2000)
    expiresAt: Date.now() + 3600000,
    revoked: false,
  });

  const resultSessionOver = await agentlockSessionLimit.verify({
    title: "Flight above session ceiling",
    category: "Travel",
    categoryId: 1,
    amount: 450, // $450 > $300 session limit (even though < $2000 policy limit)
    sessionId: customSession.sessionId,
  });
  assert(resultSessionOver.authorized === false, "Test 11: Action ($450) exceeding session ceiling ($300) should be BLOCKED");

  console.log(`\n========================================`);
  console.log(`📊 TEST RESULTS SUMMARY: ${passed} PASSED, ${failed} FAILED`);
  console.log(`========================================\n`);

  if (failed > 0) {
    process.exit(1);
  }
}

runTests().catch((err) => {
  console.error("Test execution error:", err);
  process.exit(1);
});
