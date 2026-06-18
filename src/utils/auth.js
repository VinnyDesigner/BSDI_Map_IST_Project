import IdentityManager from "@arcgis/core/identity/IdentityManager";

const PORTAL_URL = "https://gis15.smartgeoapps.com/portal";
const TOKEN_URL = `${PORTAL_URL}/sharing/rest/generateToken`;
const USERNAME = "ISTDev";
const PASSWORD = "IST@test202605";

let refreshTimeoutId = null;

/**
 * Retrieve token from sessionStorage if it is still valid
 */
export function getStoredToken() {
  try {
    const token = sessionStorage.getItem("gis_portal_token");
    const expiresStr = sessionStorage.getItem("gis_portal_token_expires");
    if (!token || !expiresStr) return null;

    const expires = parseInt(expiresStr, 10);
    const now = Date.now();
    // If the token is within 5 minutes of expiring, treat it as expired
    if (expires - now < 5 * 60 * 1000) {
      clearStoredToken();
      return null;
    }
    return { token, expires };
  } catch (e) {
    console.error("[Portal Auth] Failed to read from sessionStorage:", e);
    return null;
  }
}

/**
 * Clear stored token from sessionStorage
 */
export function clearStoredToken() {
  try {
    sessionStorage.removeItem("gis_portal_token");
    sessionStorage.removeItem("gis_portal_token_expires");
  } catch (e) {
    console.error("[Portal Auth] Failed to clear sessionStorage:", e);
  }
  if (refreshTimeoutId) {
    clearTimeout(refreshTimeoutId);
    refreshTimeoutId = null;
  }
}

/**
 * Request a new token from the ArcGIS Enterprise Portal
 */
export async function fetchPortalToken() {
  const params = new URLSearchParams({
    username: USERNAME,
    password: PASSWORD,
    referer: window.location.origin,
    expiration: "1440", // 24 hours (1440 minutes)
    f: "json"
  });

  const response = await fetch(TOKEN_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded"
    },
    body: params.toString()
  });

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}: ${response.statusText}`);
  }

  const data = await response.json();
  if (data.error) {
    throw new Error(data.error.message || "Authentication token request denied by Portal.");
  }

  if (!data.token || !data.expires) {
    throw new Error("Invalid token response format from Portal.");
  }

  return {
    token: data.token,
    expires: data.expires // Millisecond timestamp
  };
}

/**
 * Registers the token with IdentityManager and schedules the next auto-refresh
 */
export function registerAndScheduleToken(token, expires, onTokenRefreshed) {
  // Register token for both the Server and Portal endpoints
  IdentityManager.registerToken({
    server: "https://gis15.smartgeoapps.com/server",
    token: token
  });

  IdentityManager.registerToken({
    server: "https://gis15.smartgeoapps.com/portal",
    token: token
  });

  // Store in session
  try {
    sessionStorage.setItem("gis_portal_token", token);
    sessionStorage.setItem("gis_portal_token_expires", expires.toString());
  } catch (e) {
    console.error("[Portal Auth] Failed to write token to sessionStorage:", e);
  }

  // Clear any existing refresh timers
  if (refreshTimeoutId) {
    clearTimeout(refreshTimeoutId);
  }

  // Calculate refresh delay (5 minutes before expiration)
  const now = Date.now();
  const refreshTime = expires - 5 * 60 * 1000;
  const delay = Math.max(1000, refreshTime - now); // Minimum 1 second delay

  console.log(`[Portal Auth] Token registered successfully. Auto-refresh scheduled in ${Math.round(delay / 1000 / 60)} minutes.`);

  refreshTimeoutId = setTimeout(async () => {
    try {
      console.log("[Portal Auth] Token refresh triggered...");
      const data = await fetchPortalToken();
      registerAndScheduleToken(data.token, data.expires, onTokenRefreshed);
      if (onTokenRefreshed) {
        onTokenRefreshed(data.token);
      }
    } catch (err) {
      console.error("[Portal Auth] Token auto-refresh failed. Retrying in 1 minute:", err);
      // Retry in 1 minute
      refreshTimeoutId = setTimeout(() => {
        registerAndScheduleToken(token, expires, onTokenRefreshed);
      }, 60 * 1000);
    }
  }, delay);
}

/**
 * Main Portal Authentication initialization function
 */
export async function initializePortalAuth(onTokenRefreshed, showToastError) {
  try {
    // 1. Try to use a valid session token first
    const stored = getStoredToken();
    if (stored) {
      console.log("[Portal Auth] Found valid token in session storage.");
      registerAndScheduleToken(stored.token, stored.expires, onTokenRefreshed);
      return stored.token;
    }

    // 2. Fetch new token from Portal sharing REST services
    console.log("[Portal Auth] No valid token in session. Requesting new token...");
    const data = await fetchPortalToken();
    registerAndScheduleToken(data.token, data.expires, onTokenRefreshed);
    return data.token;
  } catch (err) {
    console.error("[Portal Auth] Authentication initialization failed:", err);
    if (showToastError) {
      showToastError(`ArcGIS Portal Authentication failed: ${err.message}. Loading public services only.`);
    }
    // Return null so public layers can load
    return null;
  }
}
