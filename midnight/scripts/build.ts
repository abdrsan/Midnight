import { execSync } from "child_process";
import path from "path";
import fs from "fs";

function resolveCompactCli(): string {
  if (process.env.COMPACT_CLI) {
    return process.env.COMPACT_CLI;
  }

  // 1. Try finding compact on PATH via `which`
  try {
    const whichOutput = execSync("which compact", { encoding: "utf8" }).trim();
    if (whichOutput) {
      return whichOutput;
    }
  } catch {
    // Ignore error if `which` fails
  }

  // 2. Check standard installation paths
  const homeDir = process.env.HOME || process.env.USERPROFILE || "";
  const localBinPath = path.join(homeDir, ".local/bin/compact");
  if (fs.existsSync(localBinPath)) {
    return localBinPath;
  }

  const compactBinPath = path.join(homeDir, ".compact/bin/compact");
  if (fs.existsSync(compactBinPath)) {
    return compactBinPath;
  }

  // 3. Fallback to `compact`
  return "compact";
}

function buildContract() {
  console.log("🔒 Building AgentLock Compact Smart Contract...");

  const rootDir = path.resolve(__dirname, "../../");
  const contractPath = path.join(rootDir, "midnight/contracts/AgentLock.compact");
  const outputDir = path.join(rootDir, "midnight/build");
  const compactCli = resolveCompactCli();

  if (!fs.existsSync(contractPath)) {
    console.error(`❌ Contract file not found: ${contractPath}`);
    process.exit(1);
  }

  try {
    const cmd = `"${compactCli}" compile "${contractPath}" "${outputDir}"`;
    console.log(`Executing: ${cmd}`);
    const output = execSync(cmd, { encoding: "utf8" });
    console.log(output);
    console.log("✅ Compact Smart Contract compiled successfully!");
    console.log(`📁 Artifacts generated in: ${outputDir}`);
  } catch (error: any) {
    console.error("❌ Compact compilation failed:", error.stdout || error.message);
    process.exit(1);
  }
}

buildContract();
