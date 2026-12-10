import { Outlet, Link, useNavigate } from "react-router-dom";
import { clearAuth, getAuthUsername } from "../auth";

export const DashboardPage = () => {
  const navigate = useNavigate();

  const logout = () => {
    clearAuth();
    navigate("/", { replace: true });
  };

  return (
    <>
      <div id="app_container">
        <aside id="sidebar">
          <div className="logo_container">
            <h1>Dashboard</h1>
          </div>
          <ul className="page_links">
            <li>
              <Link to="events">Events</Link>
            </li>
            <li>
              <Link to="transactions">Transactions</Link>
            </li>
            <li>
              <Link to="royal-honorees">Royal Honorees</Link>
            </li>
            <li>
              <Link to="publishing">Publishing</Link>
            </li>
          </ul>
          <div className="session_controls">
            <span>{getAuthUsername()}</span>
            <button type="button" onClick={logout}>Log out</button>
          </div>
        </aside>
        <section id="main_app">
          <Outlet />
        </section>
      </div>
    </>
  );
};
