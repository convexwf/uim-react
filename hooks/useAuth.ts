"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { api, ApiError } from "@/lib/api";
import {
  clearToken,
  getStoredUser,
  getToken,
  logout as authLogout,
  setToken,
} from "@/lib/auth";
import type { User } from "@/lib/types";

export type AuthState = {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
};

export function useAuth() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadStored = useCallback(() => {
    const pair = getToken();
    const storedUser = getStoredUser();
    if (pair && storedUser) {
      setUser(storedUser);
    } else {
      setUser(null);
    }
    setIsLoading(false);
  }, []);

  useEffect(() => {
    loadStored();
  }, [loadStored]);

  const login = useCallback(
    async (username: string, password: string) => {
      setError(null);
      try {
        const res = await api.login(username, password);
        setToken(
          { access_token: res.access_token, refresh_token: res.refresh_token },
          res.user as User
        );
        setUser(res.user as User);
        router.push("/conversations");
      } catch (e) {
        if (process.env.NODE_ENV !== "production") {
          console.error("[Auth] login failed", e);
        }
        const msg = e instanceof ApiError ? e.message : "登录失败";
        setError(msg);
        throw e;
      }
    },
    [router]
  );

  const register = useCallback(
    async (username: string, email: string, password: string) => {
      setError(null);
      try {
        const res = await api.register(username, email, password);
        setToken(
          { access_token: res.access_token, refresh_token: res.refresh_token },
          res.user as User
        );
        setUser(res.user as User);
        router.push("/conversations");
      } catch (e) {
        if (process.env.NODE_ENV !== "production") {
          console.error("[Auth] register failed", e);
        }
        const msg = e instanceof ApiError ? e.message : "注册失败";
        setError(msg);
        throw e;
      }
    },
    [router]
  );

  const logout = useCallback(() => {
    authLogout(true);
    setUser(null);
  }, []);

  const refreshIfNeeded = useCallback(async (): Promise<boolean> => {
    const pair = getToken();
    if (!pair?.refresh_token) return false;
    try {
      const next = await api.refresh(pair.refresh_token);
      setToken({
        access_token: next.access_token,
        refresh_token: next.refresh_token,
      });
      return true;
    } catch {
      clearToken();
      setUser(null);
      if (typeof window !== "undefined") window.location.href = "/login";
      return false;
    }
  }, []);

  return {
    user,
    isAuthenticated: !!user,
    isLoading,
    error,
    login,
    register,
    logout,
    refreshIfNeeded,
    setError,
  };
}
