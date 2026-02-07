/**
 * Thirdweb Configuration
 * Configures supported chains and wallets for blockchain integration
 */

import { defineChain } from "thirdweb";

// Supported chains for LEGALVAULT
export const SUPPORTED_CHAINS = {
  sepolia: defineChain(11155111), // Ethereum Sepolia Testnet
  //   ethereum: defineChain(1), // Ethereum Mainnet
  //   polygon: defineChain(137), // Polygon Mainnet
  //   polygonAmoy: defineChain(80002), // Polygon Amoy Testnet
};

// Default chain (using Sepolia testnet for development)
export const DEFAULT_CHAIN = SUPPORTED_CHAINS.sepolia;

// Thirdweb Client ID (should be set in environment variables)
export const THIRDWEB_CLIENT_ID = import.meta.env.VITE_THIRDWEB_CLIENT_ID || "";

// Roles allowed to connect wallet
export const WALLET_CONNECTED_ROLES = ["admin", "police", "judge", "lawyer"];

// Wallet connection configuration
export const WALLET_CONFIG = {
  // Display name for each role
  roleNames: {
    admin: "Administrator",
    police: "Police Officer",
    judge: "Judge",
    lawyer: "Legal Counsel",
  },

  // Required network for wallet connection
  requiredChain: DEFAULT_CHAIN,

  // Supported wallet types
  supportedWallets: [
    "metamask",
    "coinbase",
    "trust",
    "walletconnect",
    "injected",
  ],
};

export default {
  SUPPORTED_CHAINS,
  DEFAULT_CHAIN,
  THIRDWEB_CLIENT_ID,
  WALLET_CONNECTED_ROLES,
  WALLET_CONFIG,
};
