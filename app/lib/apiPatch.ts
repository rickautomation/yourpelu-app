import { apiFetch } from "./apiClient";
import { parseApiError } from "./apiError";

export async function apiPatch<T>(url: string, body: unknown): Promise<T> {
  const res = await apiFetch(url, {
    method: "PATCH",
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    throw await parseApiError(res, "PATCH");
  }

  return res.json() as Promise<T>;
}
