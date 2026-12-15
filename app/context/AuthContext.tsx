"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { apiGet } from "../lib/apiGet";
import { apiPost } from "../lib/apiPost";
import {
  identifyUser,
  POSTHOG_EVENTS,
  resetAnalytics,
  trackEvent,
} from "../lib/analytics";

export interface AuthUserProfile {
  id: string;
  avatarUrl?: string;
  bio?: string;
  birthDate?: string;
  address?: string;
}

export interface AuthUser {
  id: string;
  name: string;
  lastname: string;
  phoneNumber: string;
  email: string;
  rol: string;
  avatarUrl?: string;
  userProfile?: AuthUserProfile;
}

export interface AuthContextValue {
  user: AuthUser | null;
  loading: boolean;
  error: string | null;
  isAuthenticated: boolean;
  isUnauthorized: boolean;
  avatarUrl: string | null;
  fetchUser: () => Promise<void>;
  refreshUser: (updatedUser?: AuthUser) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchUser = useCallback(async () => {
    try {
      const data = await apiGet<AuthUser>("/auth/me");
      setUser(data);
      setError(null);
    } catch {
      setUser(null);
      setError("No autorizado");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUser();
  }, [fetchUser]);

  useEffect(() => {
    if (user) {
      identifyUser(user);
    }
  }, [user]);

  const refreshUser = useCallback(
    async (updatedUser?: AuthUser) => {
      if (updatedUser) {
        setUser(updatedUser);
        setError(null);
        return;
      }
      await fetchUser();
    },
    [fetchUser],
  );

  const logout = useCallback(async () => {
    trackEvent(POSTHOG_EVENTS.USER_LOGGED_OUT, {
      user_role: user?.rol,
    });
    resetAnalytics();

    try {
      await apiPost("/auth/logout", {});
    } catch (err) {
      console.error("Error en logout", err);
    } finally {
      setUser(null);

      if (typeof window !== "undefined") {
        if ("caches" in window) {
          try {
            const cacheKeys = await caches.keys();
            await Promise.all(cacheKeys.map((key) => caches.delete(key)));
          } catch (cErr) {
            console.error("Error limpiando cache PWA", cErr);
          }
        }
        window.location.href = "/login";
      }
    }
  }, [user?.rol]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      loading,
      error,
      isAuthenticated: !!user && !error,
      isUnauthorized: !!error && !user,
      avatarUrl: user?.userProfile?.avatarUrl || user?.avatarUrl || null,
      fetchUser,
      refreshUser,
      logout,
    }),
    [user, loading, error, fetchUser, refreshUser, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useOptionalAuthContext(): AuthContextValue | null {
  return useContext(AuthContext);
}
