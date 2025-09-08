// const { ethers } = require('ethers');
// const logger = require('../utils/logger');

// // Smart contract ABI (replace with actual ABI from EvidenceRegistry.sol)
// const contractABI = [
//   'function addEvidence(string memory evidenceId, bytes32 hash, string memory cloudinaryUrl, bytes32 uploaderHash) public',
//   'function logCustodyAction(string memory evidenceId, string memory action, bytes32 userHash) public',
//   'function verifyEvidence(string memory evidenceId, bytes32 providedHash) public view returns (bool)',
//   'function getCustodyLogs(string memory evidenceId) public view returns (tuple(string action, bytes32 userHash, uint256 timestamp)[])',
// ];

// // Contract address (replace with deployed contract address)
// const contractAddress = '0xYourContractAddressHere'; // Update after deployment

// const provider = new ethers.providers.JsonRpcProvider(process.env.INFURA_URL);
// const wallet = new ethers.Wallet(process.env.PRIVATE_KEY, provider);
// const contract = new ethers.Contract(contractAddress, contractABI, wallet);

// try {
//   logger.info('Blockchain configuration initialized');
// } catch (error) {
//   logger.error('Blockchain configuration failed', { error: error.message });
//   throw error;
// }

// module.exports = {
//   provider,
//   wallet,
//   contract,
//   abi: contractABI,
//   address: contractAddress,
// };

