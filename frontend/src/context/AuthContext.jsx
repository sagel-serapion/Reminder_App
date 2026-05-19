import { createContext, useState } from "react";

export const AuthContext = createContext(null);

function decodeToken(token) {
  try {
    const payload = JSON.parse(
      atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/"))
    );
    const rawRole = payload.role || "";
    const role = rawRole.replace("ROLE_", "");
    return { ...payload, role };
  } catch {
    return null;
  }
}

// Check exp claim — returns true if token is expired
function isTokenExpired(token) {
  try {
    const payload = decodeToken(token);
    if (!payload?.exp) return true;
    return payload.exp * 1000 < Date.now(); // exp is seconds, Date.now() is ms
  } catch {
    return true;
  }
}

export function AuthProvider({ children }) {
  
  const [token, setToken] = useState(
    () => {
    const stored = localStorage.getItem("token");
    // Auto-clear expired token on page load
    if (stored && isTokenExpired(stored)) {
      localStorage.removeItem("token");
      return null;
    }
    return stored;
  });

  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem("token");
    if (!stored || isTokenExpired(stored)) return null;
    return decodeToken(stored);
  });

  const saveAuth = (data) => {
    localStorage.setItem("token", data.token);
    setToken(data.token);
    setUser(decodeToken(data.token));
  };

  const logout = () => {
    localStorage.removeItem("token");
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ token, user, saveAuth, logout }}>
      {children}
    </AuthContext.Provider>
  );
}