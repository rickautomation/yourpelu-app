"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import {
  useOptionalAuthContext,
  type AuthUser,
} from "../context/AuthContext";
import { apiGet } from "../lib/apiGet";
import { apiPost } from "../lib/apiPost";

export function useAuth() {
  const ctx = useOptionalAuthContext();
  const router = useRouter();

  const [localUser, setLocalUser] = useState<AuthUser | null>(null);
  const [localLoading, setLocalLoading] = useState(!ctx);
  const [localError, setLocalError] = useState<string | null>(null);

  const localFetchUser = useCallback(async () => {
    try {
      const data = await apiGet<AuthUser>("/auth/me");
      setLocalUser(data);
      setLocalError(null);
    } catch {
      setLocalUser(null);
      setLocalError("No autorizado");
    } finally {
      setLocalLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!ctx) {
      localFetchUser();
    }
  }, [ctx, localFetchUser]);

  const localLogout = useCallback(async () => {
    try {
      await apiPost("/auth/logout", {});
    } catch (err) {
      console.error("Error en logout", err);
    } finally {
      setLocalUser(null);
      router.push("/login");
    }
  }, [router]);

  const localRefreshUser = useCallback(
    async (updatedUser?: AuthUser) => {
      if (updatedUser) {
        setLocalUser(updatedUser);
        setLocalError(null);
        return;
      }
      await localFetchUser();
    },
    [localFetchUser],
  );

  if (ctx) {
    return {
      ...ctx,
      router,
    };
  }

  return {
    user: localUser,
    loading: localLoading,
    error: localError,
    isAuthenticated: !!localUser && !localError,
    isUnauthorized: !!localError && !localUser,
    avatarUrl:
      localUser?.userProfile?.avatarUrl || localUser?.avatarUrl || null,
    fetchUser: localFetchUser,
    refreshUser: localRefreshUser,
    logout: localLogout,
    router,
  };
}
