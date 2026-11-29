import { createContext, useContext, useEffect, useState, useCallback } from "react";
import { api, setAuthToken } from "../lib/api";

const AuthContext = createContext(null);
const STORAGE_KEY = "anvil.token";

function extractErrorMessage(err, fallback) {
  return err?.response?.data?.error ?? fallback;
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem(STORAGE_KEY));
  // "loading" covers the initial /me check on page load, so routes can
  // wait for it instead of redirecting to /login for a split second.
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function restoreSession() {
      if (!token) {
        setLoading(false);
        return;
      }

      setAuthToken(token);
      try {
        const { data } = await api.get("/auth/me");
        if (!cancelled) setUser(data.user);
      } catch {
        if (!cancelled) {
          setToken(null);
          localStorage.removeItem(STORAGE_KEY);
          setAuthToken(null);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    restoreSession();
    return () => {
      cancelled = true;
    };
    // Only re-run when the token itself changes (login/logout), not on
    // every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  function applySession(nextToken, nextUser) {
    localStorage.setItem(STORAGE_KEY, nextToken);
    setAuthToken(nextToken);
    setToken(nextToken);
    setUser(nextUser);
  }

  const login = useCallback(async ({ email, password }) => {
    try {
      const { data } = await api.post("/auth/login", { email, password });
      applySession(data.token, data.user);
      return { ok: true };
    } catch (err) {
      return { ok: false, error: extractErrorMessage(err, "Couldn't log in. Try again.") };
    }
  }, []);

  const register = useCallback(async ({ name, email, password }) => {
    try {
      const { data } = await api.post("/auth/register", { name, email, password });
      applySession(data.token, data.user);
      return { ok: true };
    } catch (err) {
      return { ok: false, error: extractErrorMessage(err, "Couldn't create your account.") };
    }
  }, []);

  const forgotPassword = useCallback(async (email) => {
    try {
      const { data } = await api.post("/auth/forgot-password", { email });
      return { ok: true, devToken: data.devToken };
    } catch (err) {
      return { ok: false, error: extractErrorMessage(err, "Something went wrong.") };
    }
  }, []);

  const resetPassword = useCallback(async ({ token: resetToken, password }) => {
    try {
      await api.post("/auth/reset-password", { token: resetToken, password });
      return { ok: true };
    } catch (err) {
      return { ok: false, error: extractErrorMessage(err, "That reset link didn't work.") };
    }
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setAuthToken(null);
    setToken(null);
    setUser(null);
  }, []);

  const value = {
    user,
    isAuthenticated: !!user,
    loading,
    login,
    register,
    logout,
    forgotPassword,
    resetPassword,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}
