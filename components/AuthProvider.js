"use client";
import { createContext, useContext, useEffect, useState } from "react";

const Ctx = createContext({ user: null, ready: false, login() {}, logout() {} });

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let token = null;
    try {
      token = localStorage.getItem("js_token");
    } catch {}
    if (!token) {
      setReady(true);
      return;
    }
    fetch("/api/auth/me", { headers: { Authorization: "Bearer " + token } })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d && d.user) setUser(d.user);
        else {
          try {
            localStorage.removeItem("js_token");
          } catch {}
        }
      })
      .catch(() => {})
      .finally(() => setReady(true));
  }, []);

  const login = (token, u) => {
    try {
      localStorage.setItem("js_token", token);
    } catch {}
    setUser(u);
  };
  const logout = () => {
    try {
      localStorage.removeItem("js_token");
    } catch {}
    setUser(null);
  };

  return <Ctx.Provider value={{ user, ready, login, logout }}>{children}</Ctx.Provider>;
}

export const useAuth = () => useContext(Ctx);
