/**
 * Thirdweb Client Initialization
 * Creates a client instance for wallet connections and blockchain interactions
 */

import { createThirdwebClient } from "thirdweb";

// Initialize the thirdweb client
// Requires VITE_THIRDWEB_CLIENT_ID environment variable to be set
export const client = createThirdwebClient({
  clientId: import.meta.env.VITE_THIRDWEB_CLIENT_ID || "default-client-id",
});

export default client;
