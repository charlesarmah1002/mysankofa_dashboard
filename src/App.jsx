import { BrowserRouter, Routes, Route } from "react-router-dom";
import "./App.css";
import { LogInPage } from "./Pages/LogInPage";
import { DashboardPage } from "./Pages/DashboardPage";
import { EventsPage } from "./Pages/DashboardPages/EventsPage";
import { TransactionsPage } from "./Pages/DashboardPages/TransactionsPage";
import { PublishingPage } from "./Pages/DashboardPages/PublishingPage";
import { ProtectedRoute } from "./Components/ProtectedRoute";
import { RoyalHonorees } from "./Pages/DashboardPages/RoyalHonorees";

function App() {
  return (
    <>
      <BrowserRouter>
        <Routes>
          <Route path="" element={<LogInPage />} />
          <Route
            path="dashboard"
            element={
              <ProtectedRoute>
                <DashboardPage />
              </ProtectedRoute>
            }
          >
            <Route path="" element={<h1>Hello There</h1>} />
            <Route path="events" element={<EventsPage />} />
            <Route path="transactions" element={<TransactionsPage />} />
            <Route path="publishing" element={<PublishingPage />} />
            <Route path="royal-honorees" element={<RoyalHonorees />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </>
  );
}

export default App;
