import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { API_BASE_URL, clearAuth, getAccessToken, getAuthHeaders } from "../auth";

export const ProtectedRoute = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(() =>
    getAccessToken() ? null : false
  );

  useEffect(() => {
    const token = getAccessToken();
    if (!token) {
      return;
    }

    const validateSession = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/users/me`, {
          headers: getAuthHeaders({ Accept: "application/json" }),
        });
        if (!response.ok) {
          clearAuth();
          setIsAuthenticated(false);
          return;
        }
        setIsAuthenticated(true);
      } catch {
        clearAuth();
        setIsAuthenticated(false);
      }
    };

    validateSession();
  }, []);

  if (isAuthenticated === null) {
    return <div id="form_page">Checking your session...</div>;
  }

  return isAuthenticated ? children : <Navigate to="/" replace />;
};
