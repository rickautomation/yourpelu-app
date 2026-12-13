import { apiPut } from "./apiPut";

export async function apiUpdate<T>(url: string, body: unknown): Promise<T> {
  return apiPut<T>(url, body);
}
