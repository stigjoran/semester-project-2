import { clearSession } from "../utils/auth.js";
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "https://v2.api.noroff.dev";

const API_KEY = import.meta.env.VITE_API_KEY;
export async function request(endpoint, method = "GET", body = null, token = null) {
  const headers = {
    "Content-Type": "application/json",
  };

  if (API_KEY) {
    headers["X-Noroff-API-Key"] = API_KEY;
  }

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const options = {
    method,
    headers,
  };

  if (body !== null) {
    options.body = JSON.stringify(body);
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, options);

  const text = await response.text();
  let data = null;

  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = text;
    }
  }

  if (!response.ok) {
    if (response.status === 401 && token) {
      clearSession();
      window.location.replace("/login.html");
      throw new Error("Your session has expired. Please log in again.");
    }
    const message = data?.errors?.[0]?.message || `Request failed (${response.status})`;

    const error = new Error(message);
    error.status = response.status;

    throw error;
  }

  return data;
}
