import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { API_BASE_URL, clearAuth, getAccessToken, storeAuth } from "../auth";

export const LogInPage = () => {
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (getAccessToken()) {
    return <Navigate to="/dashboard" replace />;
  }

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);

    try {
      const response = await fetch(`${API_BASE_URL}/users/login`, {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ username, password }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "Unable to log in");
      }

      if (!data.access_token) {
        throw new Error("The server did not return an access token");
      }

      storeAuth(data.access_token, username);
      navigate("/dashboard", { replace: true });
    } catch (loginError) {
      clearAuth();
      setError(
        loginError instanceof Error
          ? loginError.message
          : "Unable to log in",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div id="form_page">
      <div className="form_container">
        <form onSubmit={handleSubmit}>
          <h2>Welcome back!</h2>
          {error && <p className="login_error" role="alert">{error}</p>}
          <div className="input_field">
            <label htmlFor="username">Username</label>
            <input
              type="text"
              name="username"
              id="username"
              autoComplete="username"
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              required
            />
          </div>
          <div className="input_field">
            <label htmlFor="password">Password</label>
            <input
              type="password"
              name="password"
              id="password"
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />
          </div>
          <div className="input_field">
            <input
              type="submit"
              value={isSubmitting ? "Logging in..." : "Log In"}
              disabled={isSubmitting}
            />
          </div>
        </form>
      </div>
    </div>
  );
};
