import { apiFetch } from "./apiClient";
import { parseApiError } from "./apiError";

export async function apiPut<T>(url: string, body: unknown): Promise<T> {
  const res = await apiFetch(url, {
    method: "PUT",
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    throw await parseApiError(res, "PUT");
  }

  return res.json() as Promise<T>;
}
