import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { apiRequest } from "@/lib/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const refreshUser = useCallback(async () => {
    const token = localStorage.getItem("accessflowToken");
    if (!token) { setUser(null); setLoading(false); return null; }
    setLoading(true);
    try { const { user: currentUser } = await apiRequest("/user/me"); setUser(currentUser); return currentUser; }
    catch { localStorage.removeItem("accessflowToken"); setUser(null); return null; }
    finally { setLoading(false); }
  }, []);
  const logout = useCallback(() => { localStorage.removeItem("accessflowToken"); setUser(null); }, []);
  useEffect(() => { refreshUser(); }, [refreshUser]);
  useEffect(() => {
    const invalidate = () => logout();
    window.addEventListener("accessflow:unauthorized", invalidate);
    return () => window.removeEventListener("accessflow:unauthorized", invalidate);
  }, [logout]);
  return <AuthContext.Provider value={{ user, loading, refreshUser, logout }}>{children}</AuthContext.Provider>;
}

export const useAuth = () => {
  const value = useContext(AuthContext);
  if (!value) throw new Error("useAuth must be used inside AuthProvider");
  return value;
};

export const ROLE_HOME = {
  SUPER_ADMIN: "/dashboard",
  ADMIN: "/org-admin/dashboard",
  APPROVER: "/approver/dashboard",
  MEMBER: "/member/dashboard",
};

export function RequireAuth({ children, roles }) {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading) return <div className="flex min-h-screen items-center justify-center text-sm text-slate-500">Loading your workspace…</div>;
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (user.role !== "SUPER_ADMIN" && !user.organizationId && location.pathname !== "/onboarding") return <Navigate to="/onboarding" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to={ROLE_HOME[user.role] || "/login"} replace />;
  return children;
}
