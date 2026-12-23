import { useConvexConnectionState } from "convex/react";

// Data that can't arrive would otherwise say "Loading" forever.
function LoadingText({ children }) {
  const { isWebSocketConnected, connectionRetries } = useConvexConnectionState();
  if (isWebSocketConnected || connectionRetries < 2) return children;
  return "Can't reach Tugma. Check your connection. We'll keep trying.";
}

export default LoadingText;
