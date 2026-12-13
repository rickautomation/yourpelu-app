"use client";

import { useAuth } from "./useAuth";

export function useSecureAuth() {
  const { user, loading, error, fetchUser, logout, router } = useAuth();

  return {
    user,
    loading,
    error,
    fetchUser,
    logout,
    router,
  };
}
