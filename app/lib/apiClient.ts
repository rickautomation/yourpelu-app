const AUTH_NO_RETRY_PATHS = new Set([
  "/auth/login",
  "/auth/register",
  "/auth/refresh",
  "/auth/logout",
]);

let refreshInFlight: Promise<boolean> | null = null;

async function refreshAccessToken(): Promise<boolean> {
  if (!refreshInFlight) {
    refreshInFlight = fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/refresh`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
    })
      .then((res) => res.ok)
      .catch(() => false)
      .finally(() => {
        refreshInFlight = null;
      });
  }

  return refreshInFlight;
}

export async function apiFetch(
  url: string,
  init: RequestInit = {},
): Promise<Response> {
  const fullUrl = `${process.env.NEXT_PUBLIC_API_URL}${url}`;
  const requestInit: RequestInit = {
    ...init,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...(init.headers || {}),
    },
  };

  let res = await fetch(fullUrl, requestInit);

  if (res.status === 401 && !AUTH_NO_RETRY_PATHS.has(url)) {
    const refreshed = await refreshAccessToken();
    if (refreshed) {
      res = await fetch(fullUrl, requestInit);
    }
  }

  return res;
}
