import { apiFetch } from "./apiClient";
import { parseApiError } from "./apiError";

export async function apiGet<T>(url: string): Promise<T> {
  const res = await apiFetch(url, { method: "GET" });

  if (!res.ok) {
    throw await parseApiError(res, "GET");
  }

  return res.json() as Promise<T>;
}
