"use client";

import { useEffect, useState } from "react";

const ADMIN_AUTH_EVENT = "faculty-directory:admin-auth-updated";

function dispatchAdminAuthUpdated() {
  window.dispatchEvent(new Event(ADMIN_AUTH_EVENT));
}

export function useAdminAuth() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    let isActive = true;

    async function refreshAuthState() {
      try {
        const response = await fetch("/api/admin/session", { cache: "no-store" });
        const data = (await response.json()) as { authenticated?: boolean };
        if (isActive) {
          setIsAuthenticated(response.ok && data.authenticated === true);
        }
      } catch {
        if (isActive) {
          setIsAuthenticated(false);
        }
      } finally {
        if (isActive) {
          setIsReady(true);
        }
      }
    }

    function handleAuthUpdate() {
      void refreshAuthState();
    }

    void refreshAuthState();
    window.addEventListener(ADMIN_AUTH_EVENT, handleAuthUpdate);

    return () => {
      isActive = false;
      window.removeEventListener(ADMIN_AUTH_EVENT, handleAuthUpdate);
    };
  }, []);

  async function login(username: string, password: string) {
    try {
      const response = await fetch("/api/admin/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const data = (await response.json()) as {
        authenticated?: boolean;
        error?: string;
      };

      if (!response.ok || data.authenticated !== true) {
        return {
          ok: false as const,
          error: data.error ?? "Unable to sign in.",
        };
      }

      setIsAuthenticated(true);
      dispatchAdminAuthUpdated();
      return { ok: true as const };
    } catch {
      return {
        ok: false as const,
        error: "Unable to reach faculty administration.",
      };
    }
  }

  async function logout() {
    setIsAuthenticated(false);
    try {
      await fetch("/api/admin/session", { method: "DELETE" });
    } finally {
      dispatchAdminAuthUpdated();
    }
  }

  return { isAuthenticated, isReady, login, logout };
}
