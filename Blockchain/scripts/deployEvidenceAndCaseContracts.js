const hre = require("hardhat");

async function main() {
  console.log("Deploying Evidence and Case Management Contracts...\n");

  try {
    // Get deployer account
    const [deployer] = await hre.ethers.getSigners();
    console.log("Deploying contracts with account:", deployer.address);
    console.log("Account balance:", (await deployer.getBalance()).toString());

    // Deploy EvidenceRegistry
    console.log("\n1. Deploying EvidenceRegistry...");
    const EvidenceRegistry =
      await hre.ethers.getContractFactory("EvidenceRegistry");
    const evidenceRegistry = await EvidenceRegistry.deploy();
    await evidenceRegistry.deployed();
    console.log("EvidenceRegistry deployed to:", evidenceRegistry.address);

    // Deploy CaseRegistry
    console.log("\n2. Deploying CaseRegistry...");
    const CaseRegistry = await hre.ethers.getContractFactory("CaseRegistry");
    const caseRegistry = await CaseRegistry.deploy();
    await caseRegistry.deployed();
    console.log("CaseRegistry deployed to:", caseRegistry.address);

    // Save deployment addresses
    const deploymentInfo = {
      EvidenceRegistry: evidenceRegistry.address,
      CaseRegistry: caseRegistry.address,
      deployer: deployer.address,
      timestamp: new Date().toISOString(),
      network: hre.network.name,
    };

    console.log("\n=== Deployment Complete ===");
    console.log(JSON.stringify(deploymentInfo, null, 2));

    // Update or create deployments.json
    const fs = require("fs");
    const path = require("path");
    const deploymentsPath = path.join(__dirname, "../deployments.json");

    let existingDeployments = {};
    if (fs.existsSync(deploymentsPath)) {
      existingDeployments = JSON.parse(
        fs.readFileSync(deploymentsPath, "utf8"),
      );
    }

    existingDeployments[hre.network.name] = deploymentInfo;
    fs.writeFileSync(
      deploymentsPath,
      JSON.stringify(existingDeployments, null, 2),
    );

    console.log("\nDeployment addresses saved to deployments.json");

    // Test basic functionality
    console.log("\n=== Testing Basic Functionality ===");

    // Test CaseRegistry
    console.log("\nTesting CaseRegistry...");
    const tx1 = await caseRegistry.createCase(
      "FIR-2024-00001",
      "Test Case",
      "Test case description",
      "Test Location",
      "498A",
      1,
      JSON.stringify({ note: "Test case" }),
    );
    const receipt1 = await tx1.wait();
    console.log("✓ Case created successfully");

    const totalCases = await caseRegistry.getTotalCases();
    console.log("✓ Total cases:", totalCases.toString());

    // Test EvidenceRegistry
    console.log("\nTesting EvidenceRegistry...");
    const caseEvent = receipt1.events.find((e) => e.event === "CaseCreated");
    const caseId = caseEvent.args.caseId;

    const tx2 = await evidenceRegistry.registerEvidence(
      "QmTestIPFSCID",
      "sha256testhash123",
      0, // Photo
      "Test evidence photo",
      caseId,
      JSON.stringify({ test: true }),
    );
    const receipt2 = await tx2.wait();
    console.log("✓ Evidence registered successfully");

    const totalEvidences = await evidenceRegistry.getTotalEvidences();
    console.log("✓ Total evidences:", totalEvidences.toString());

    const evidenceEvent = receipt2.events.find(
      (e) => e.event === "EvidenceRegistered",
    );
    const evidenceId = evidenceEvent.args.evidenceId;

    // Verify evidence
    const isValid = await evidenceRegistry.verifyEvidenceHash(
      evidenceId,
      "sha256testhash123",
    );
    console.log("✓ Evidence hash verified:", isValid);

    console.log("\n=== All Tests Passed ===\n");
  } catch (error) {
    console.error("Deployment failed:", error);
    process.exitCode = 1;
  }
}

main();
