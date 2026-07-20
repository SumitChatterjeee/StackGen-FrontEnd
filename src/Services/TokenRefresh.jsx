const BASE_URL = "http://localhost:8080";

let refreshIntervalId = null;
const REFRESH_INTERVAL_MS = 10 * 60 * 1000; // 10 minutes

export async function refreshToken() {
  const token = localStorage.getItem("token");
  if (!token) return null;

  try {
    const response = await fetch(`${BASE_URL}/api/auth/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      throw new Error("Token refresh failed");
    }

    const data = await response.json();
    if (data?.token) {
      localStorage.setItem("token", data.token);
      return data.token;
    }
    return null;
  } catch (err) {
    console.warn("Token refresh failed:", err);
    return null;
  }
}

export function startTokenRefresh() {
  if (refreshIntervalId) return;

  refreshIntervalId = setInterval(() => {
    refreshToken();
  }, REFRESH_INTERVAL_MS);
}

export function stopTokenRefresh() {
  if (refreshIntervalId) {
    clearInterval(refreshIntervalId);
    refreshIntervalId = null;
  }
}