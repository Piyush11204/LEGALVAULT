// const { ethers } = require('ethers');
// const { abi, address } = require('../config/blockchain'); // Assumes contract ABI and address
// const provider = new ethers.providers.JsonRpcProvider(process.env.INFURA_URL);
// const wallet = new ethers.Wallet(process.env.PRIVATE_KEY, provider);
// const contract = new ethers.Contract(address, abi, wallet);

// // Add evidence to blockchain
// async function addEvidence(evidenceId, hash, cloudinaryUrl, uploaderHash) {
//   try {
//     const tx = await contract.addEvidence(evidenceId, hash, cloudinaryUrl, uploaderHash);
//     await tx.wait();
//     return tx.hash;
//   } catch (error) {
//     throw new Error(`Blockchain evidence addition failed: ${error.message}`);
//   }
// }

// // Log custody action
// async function logCustodyAction(evidenceId, action, userHash) {
//   try {
//     const tx = await contract.logCustodyAction(evidenceId, action, userHash);
//     await tx.wait();
//     return tx.hash;
//   } catch (error) {
//     throw new Error(`Blockchain custody log failed: ${error.message}`);
//   }
// }

// // Verify evidence hash
// async function verifyEvidence(evidenceId, providedHash) {
//   try {
//     const isValid = await contract.verifyEvidence(evidenceId, providedHash);
//     return isValid;
//   } catch (error) {
//     throw new Error(`Blockchain verification failed: ${error.message}`);
//   }
// }

// // Get custody logs
// async function getCustodyLogs(evidenceId) {
//   try {
//     const logs = await contract.getCustodyLogs(evidenceId);
//     return logs;
//   } catch (error) {
//     throw new Error(`Blockchain log retrieval failed: ${error.message}`);
//   }
// }

// module.exports = {
//   addEvidence,
//   logCustodyAction,
//   verifyEvidence,
//   getCustodyLogs,
// };

