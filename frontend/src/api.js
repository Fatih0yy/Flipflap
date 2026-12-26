import { API_BASE_URL } from "./config.js";

export const getToken = () => localStorage.getItem("flipplay_token");
export const getUser = () => {
  try { return JSON.parse(localStorage.getItem("flipplay_user") || "null"); }
  catch { return null; }
};
export function saveSession(authResponse) {
  // Laravel Modul 5 mengirim {user: {...}, access_token: "...", token_type: "bearer"}
  localStorage.setItem("flipplay_token", authResponse.access_token);
  localStorage.setItem("flipplay_user", JSON.stringify(authResponse.user));
}
export function clearSession() {
  localStorage.removeItem("flipplay_token");
  localStorage.removeItem("flipplay_user");
}

// Semua request frontend dipusatkan di apiFetch.
export async function apiFetch(path, options = {}) {
  const headers = new Headers(options.headers || {});
  const token = getToken();
  if (token) headers.set("Authorization", `Bearer ${token}`);
  headers.set("Accept", "application/json");
  if (options.body && !(options.body instanceof FormData)) headers.set("Content-Type", "application/json");

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, { ...options, headers });
  } catch {
    throw new Error("Tidak dapat terhubung ke Laravel API. Pastikan php artisan serve aktif dan CORS mengizinkan frontend.");
  }
  if (response.status === 401) {
    clearSession();
    if (!["#/login", "#/register"].includes(location.hash)) {
      sessionStorage.setItem("flipplay_notice", "Token tidak valid atau sesi berakhir. Silakan login kembali.");
      location.hash = "#/login";
    }
  }
  if (response.status === 204) return null;
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(data.message || `Request gagal (${response.status})`);
    error.status = response.status;
    error.errors = data.errors || {};
    throw error;
  }
  return data;
}
