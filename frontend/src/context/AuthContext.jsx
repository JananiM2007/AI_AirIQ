import { useState, useEffect } from "react";

import { AuthContext } from "./authContextInstance";

import {
  login as apiLogin,
  signup as apiSignup,
  logout as apiLogout,
  fetchCurrentUser,
  getToken,
  getStoredUser
} from "../services/api";

export function AuthProvider({ children }) {

  const [user, setUser] = useState(getStoredUser());

  // If there's no token, we already know there's nothing to verify —
  // start "not loading" instead of synchronously flipping it inside
  // the effect below.
  const [loading, setLoading] = useState(() => !!getToken());

  // On first load, if a token exists, verify it against the backend
  // rather than trusting whatever is cached in localStorage — the
  // token may have expired or been revoked since the last visit.
  useEffect(() => {

    const token = getToken();

    if (!token) {
      return;
    }

    fetchCurrentUser()
      .then((freshUser) => setUser(freshUser))
      .catch(() => {
        apiLogout();
        setUser(null);
      })
      .finally(() => setLoading(false));

  }, []);

  async function login(credentials) {
    const data = await apiLogin(credentials);
    setUser(data.user);
    return data.user;
  }

  async function signup(details) {
    const data = await apiSignup(details);
    setUser(data.user);
    return data.user;
  }

  function logout() {
    apiLogout();
    setUser(null);
  }

  const value = {
    user,
    loading,
    isAuthenticated: !!user,
    login,
    signup,
    logout
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );

}
