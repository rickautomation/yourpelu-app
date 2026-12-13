import { apiFetch } from "./apiClient";
import { parseApiError } from "./apiError";

export async function apiDelete<T>(url: string): Promise<T> {
  const res = await apiFetch(url, { method: "DELETE" });

  if (!res.ok) {
    throw await parseApiError(res, "DELETE");
  }

  const text = await res.text();
  return text ? (JSON.parse(text) as T) : (null as T);
}
