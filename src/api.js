
const API_BASE_URL = "http://127.0.0.1:8000";

export async function apiRequest(endpoint, options = {}) {
  const token = localStorage.getItem("access_token");

  const headers = {
    ...options.headers,
  };

  if (options.body && !(options.body instanceof FormData)) {
    headers["Content-Type"] = "application/json";
  }

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  const responseText = await response.text();

  let data;

  try {
    data = responseText ? JSON.parse(responseText) : null;
  } catch {
    data = responseText;
  }

  if (response.status === 401) {
    console.error("Authentication failed for:", endpoint);
    console.error("Token exists:", Boolean(token));
    throw new Error("Not authenticated. Please log in again.");
  }

  if (!response.ok) {
    throw new Error(
      data?.detail || "Something went wrong"
    );
  }

  return data;
}

export default API_BASE_URL;
