export const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000/api";

export async function apiRequest(path, options = {}) {
  const token = localStorage.getItem("accessflowToken");
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });
  const data = await response.json().catch(() => ({}));
  if (response.status === 401 && token) window.dispatchEvent(new Event("accessflow:unauthorized"));
  if (!response.ok) throw new Error(data.message || `Request failed (${response.status})`);
  return data;
}
