// Token persistence (localStorage), refresh, logout

import { api } from "./api";
import type { TokenPair, User } from "./types";

const ACCESS_KEY = "uim_access_token";
const REFRESH_KEY = "uim_refresh_token";
const USER_KEY = "uim_user";

export function getToken(): TokenPair | null {
  if (typeof window === "undefined") return null;
  const access = localStorage.getItem(ACCESS_KEY);
  const refresh = localStorage.getItem(REFRESH_KEY);
  if (!access || !refresh) return null;
  return { access_token: access, refresh_token: refresh };
}

export function setToken(pair: TokenPair, user?: User | null): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(ACCESS_KEY, pair.access_token);
  localStorage.setItem(REFRESH_KEY, pair.refresh_token);
  if (user != null) {
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  }
}

export function clearToken(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem(ACCESS_KEY);
  localStorage.removeItem(REFRESH_KEY);
  localStorage.removeItem(USER_KEY);
}

export function getStoredUser(): User | null {
  if (typeof window === "undefined") return null;
  const raw = localStorage.getItem(USER_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as User;
  } catch {
    return null;
  }
}

export async function refresh(): Promise<TokenPair> {
  const current = getToken();
  if (!current) throw new Error("No refresh token");
  const next = await api.refresh(current.refresh_token);
  const pair: TokenPair = {
    access_token: next.access_token,
    refresh_token: next.refresh_token,
  };
  setToken(pair);
  return pair;
}

export function logout(redirectToLogin = true): void {
  clearToken();
  if (redirectToLogin && typeof window !== "undefined") {
    window.location.href = "/login";
  }
}
