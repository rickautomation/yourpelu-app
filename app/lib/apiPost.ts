import { apiFetch } from "./apiClient";
import { parseApiError } from "./apiError";

export async function apiPost<T>(url: string, body: unknown): Promise<T> {
  const res = await apiFetch(url, {
    method: "POST",
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    throw await parseApiError(res, "POST");
  }

  return res.json() as Promise<T>;
}
