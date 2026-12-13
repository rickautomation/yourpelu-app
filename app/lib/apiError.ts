export async function parseApiError(
  res: Response,
  method: string,
): Promise<Error> {
  let msg = `Error en la petición ${method} (HTTP ${res.status})`;

  const rawText = await res.text();
  if (rawText) {
    try {
      const errorData = JSON.parse(rawText) as {
        message?: string | string[];
      };
      if (Array.isArray(errorData.message)) {
        msg = errorData.message.join(", ");
      } else if (typeof errorData.message === "string" && errorData.message) {
        msg = errorData.message;
      } else {
        msg = rawText;
      }
    } catch {
      msg = rawText;
    }
  }

  return new Error(msg);
}
