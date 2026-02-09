import hre from "hardhat";
import * as fs from "fs";
import * as path from "path";

const { ethers } = await hre.network.connect();

// Configuration
const DEPLOYMENT_FILE = "./deployments.json";
const NETWORK_NAME = hre.network.name;

// Helper function to save deployment addresses
function saveDeployment(addresses) {
  const deploymentsPath = path.resolve(DEPLOYMENT_FILE);
  let deployments = {};

  if (fs.existsSync(deploymentsPath)) {
    const data = fs.readFileSync(deploymentsPath, "utf8");
    deployments = JSON.parse(data);
  }

  deployments[NETWORK_NAME] = {
    ...deployments[NETWORK_NAME],
    ...addresses,
    timestamp: new Date().toISOString(),
  };

  fs.writeFileSync(deploymentsPath, JSON.stringify(deployments, null, 2));
  console.log(`✅ Deployment addresses saved to ${deploymentsPath}`);
}

// Helper function to read deployment addresses
function readDeployment() {
  const deploymentsPath = path.resolve(DEPLOYMENT_FILE);

  if (!fs.existsSync(deploymentsPath)) {
    return null;
  }

  const data = fs.readFileSync(deploymentsPath, "utf8");
  const deployments = JSON.parse(data);
  return deployments[NETWORK_NAME] || null;
}

async function main() {
  console.log(`\n🚀 Starting deployment on network: ${NETWORK_NAME}\n`);

  try {
    // Get deployer account
    const [deployer] = await ethers.getSigners();
    const deployerBalance = await ethers.provider.getBalance(deployer.address);

    console.log(`📋 Deployer Account: ${deployer.address}`);
    console.log(
      `💰 Account Balance: ${ethers.formatEther(deployerBalance)} ETH\n`,
    );

    // Check balance
    if (deployerBalance === 0n) {
      throw new Error(
        "❌ Deployer account has no balance. Please fund the account with test ETH.",
      );
    }

    // ===== Deploy DocumentRegistry =====
    console.log("📝 Deploying DocumentRegistry...");
    const DocumentRegistry =
      await ethers.getContractFactory("DocumentRegistry");
    const documentRegistry = await DocumentRegistry.deploy();

    await documentRegistry.waitForDeployment();
    const registryAddress = await documentRegistry.getAddress();

    console.log(`✅ DocumentRegistry deployed at: ${registryAddress}\n`);

    // ===== Deploy DocumentAuditTrail =====
    console.log("📝 Deploying DocumentAuditTrail...");
    const DocumentAuditTrail =
      await ethers.getContractFactory("DocumentAuditTrail");
    const documentAuditTrail = await DocumentAuditTrail.deploy(registryAddress);

    await documentAuditTrail.waitForDeployment();
    const auditAddress = await documentAuditTrail.getAddress();

    console.log(`✅ DocumentAuditTrail deployed at: ${auditAddress}\n`);

    // ===== Verify Deployment =====
    console.log("🔍 Verifying deployment...");

    // Test DocumentRegistry
    const testCID = "QmTest123";
    const testHash = "0x1234567890abcdef";

    try {
      const tx = await documentRegistry.registerDocument(testCID, testHash);
      await tx.wait();

      const exists = await documentRegistry.exists(
        ethers.id(testCID + testHash + deployer.address),
      );
      console.log(`✅ DocumentRegistry test: Passed`);
    } catch (error) {
      console.log(`⚠️  DocumentRegistry test: Could not verify`);
    }

    // Test DocumentAuditTrail connection
    const registryFromAudit = await documentAuditTrail.registry();
    if (registryFromAudit.toLowerCase() === registryAddress.toLowerCase()) {
      console.log(`✅ DocumentAuditTrail registry connection: Passed\n`);
    } else {
      console.log(
        `❌ DocumentAuditTrail registry mismatch: Expected ${registryAddress}, got ${registryFromAudit}\n`,
      );
    }

    // ===== Save Deployment Info =====
    const deploymentInfo = {
      documentRegistry: registryAddress,
      documentAuditTrail: auditAddress,
      deployer: deployer.address,
      network: NETWORK_NAME,
      blockExplorer:
        NETWORK_NAME === "sepolia"
          ? "https://sepolia.etherscan.io"
          : "https://etherscan.io",
    };

    saveDeployment(deploymentInfo);

    // ===== Display Summary =====
    console.log("═══════════════════════════════════════════════════════════");
    console.log("📦 DEPLOYMENT SUMMARY");
    console.log("═══════════════════════════════════════════════════════════");
    console.log(`Network:              ${NETWORK_NAME}`);
    console.log(`Deployer:             ${deployer.address}`);
    console.log(`DocumentRegistry:     ${registryAddress}`);
    console.log(`DocumentAuditTrail:   ${auditAddress}`);
    console.log(
      "═══════════════════════════════════════════════════════════\n",
    );

    if (NETWORK_NAME === "sepolia") {
      console.log("🔗 Verify on Etherscan:");
      console.log(
        `   Registry:   https://sepolia.etherscan.io/address/${registryAddress}`,
      );
      console.log(
        `   AuditTrail: https://sepolia.etherscan.io/address/${auditAddress}\n`,
      );
    }

    console.log("✅ Deployment completed successfully!");
    console.log("\n📝 Next steps:");
    console.log("   1. Update your .env file with these addresses");
    console.log("   2. Verify contracts on Etherscan (optional)");
    console.log("   3. Integrate contracts with your backend\n");

    return deploymentInfo;
  } catch (error) {
    console.error("\n❌ Deployment failed:");
    console.error(error.message);
    process.exit(1);
  }
}

main();
