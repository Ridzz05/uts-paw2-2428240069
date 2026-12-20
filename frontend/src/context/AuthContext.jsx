import { createContext, useContext, useState } from "react";

const AuthContext = createContext(null);

function bacaUser() {
  try {
    return JSON.parse(localStorage.getItem("user") || "null");
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem("token"));
  const [user, setUser] = useState(bacaUser);

  function login(tokenBaru, userBaru) {
    localStorage.setItem("token", tokenBaru);
    localStorage.setItem("user", JSON.stringify(userBaru));
    setToken(tokenBaru);
    setUser(userBaru);
  }

  function logout() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setToken(null);
    setUser(null);
  }

  const value = { user, token, isAuthenticated: Boolean(token), login, logout };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
