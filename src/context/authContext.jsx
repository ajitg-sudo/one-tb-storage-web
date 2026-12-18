// src/context/AuthContext.jsx
import React, { createContext, useContext, useEffect, useState } from "react";
import { useNavigate, Navigate } from "react-router-dom";
import { base_url } from "../constant";

const AuthContext = createContext(null);

function decodeToken(token) {
  try {
    const payload = token.split(".")[1];
    const decoded = JSON.parse(
      atob(payload.replace(/-/g, "+").replace(/_/g, "/"))
    );
    return decoded;
    // eslint-disable-next-line no-unused-vars
  } catch (e) {
    return null;
  }
}

function isExpired(decoded) {
  if (!decoded) return true;
  if (!decoded.exp) return false;
  return Date.now() >= decoded.exp * 1000;
}

export function AuthProvider({ children }) {
  const navigate = useNavigate();
  const [token, setToken] = useState(() => localStorage.getItem("token"));
  const [user, setUser] = useState(() => {
    const t = localStorage.getItem("token");
    if (!t) return null;
    const dec = decodeToken(t);
    if (!dec || isExpired(dec)) {
      localStorage.removeItem("token");
      return null;
    }
    return {
      adminId: dec.adminId || dec.admin_id || null,
      role: dec.role || null,
      raw: dec,
    };
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!token) {
      setUser(null);
      localStorage.removeItem("token");
      return;
    }
    const dec = decodeToken(token);
    if (!dec || isExpired(dec)) {
      setToken(null);
      setUser(null);
      localStorage.removeItem("token");
      return;
    }
    setUser({
      adminId: dec.adminId || dec.admin_id || null,
      role: dec.role || null,
      raw: dec,
    });
    localStorage.setItem("token", token);
  }, [token]);

  const login = async (email, password) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${base_url}/auth/admin/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.message || "Login failed");
        setLoading(false);
        return { ok: false, error: data };
      }
      const receivedToken = data.token;
      if (!receivedToken) {
        setError("No token returned from server");
        setLoading(false);
        return { ok: false, error: "no token" };
      }
      setToken(receivedToken);
      setLoading(false);
      return { ok: true, token: receivedToken };
    } catch (err) {
      console.error("Login error:", err);
      setError("Network error");
      setLoading(false);
      return { ok: false, error: err };
    }
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem("token");
    navigate("/admin/login");
  };

  const authFetch = async (input, init = {}) => {
    const headers = new Headers(init.headers || {});
    if (token) headers.set("Authorization", `Bearer ${token}`);
    const finalInit = { ...init, headers };
    return fetch(input, finalInit);
  };

  const isAuthenticated = !!user;
  const isAdmin = user && (user.role === "admin" || user.role === "superadmin");

  const value = {
    token,
    user,
    loading,
    error,
    login,
    logout,
    authFetch,
    isAuthenticated,
    isAdmin,
    setError,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}

export function ProtectedRoute({ children, requireAdmin = false }) {
  const auth = useAuth();

  if (auth.loading) return null;

  if (!auth.isAuthenticated) {
    return <Navigate to="/admin/login" replace />;
  }

  if (requireAdmin && !auth.isAdmin) {
    return <Navigate to="/unauthorized" replace />;
  }

  return children;
}
