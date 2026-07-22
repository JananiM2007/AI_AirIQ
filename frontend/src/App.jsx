import { Routes, Route } from "react-router-dom";

import Landing from "./pages/Landing/Landing";
import Login from "./pages/Login/Login";
import CitizenLogin from "./pages/CitizenLogin/CitizenLogin";
import AdminLogin from "./pages/AdminLogin/AdminLogin";
import CitizenDashboard from "./pages/CitizenDashboard/CitizenDashboard";
import AdminDashboard from "./pages/AdminDashboard/AdminDashboard";
import SimulationHub from "./pages/SimulationHub/SimulationHub";
import ProtectedRoute from "./components/ProtectedRoute/ProtectedRoute";

function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route path="/citizen-login" element={<CitizenLogin />} />
      <Route path="/admin-login" element={<AdminLogin />} />

      <Route
        path="/citizen-dashboard"
        element={
          <ProtectedRoute role="citizen">
            <CitizenDashboard />
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin-dashboard"
        element={
          <ProtectedRoute role="admin">
            <AdminDashboard />
          </ProtectedRoute>
        }
      />

      <Route
        path="/simulation-dashboard"
        element={
          <ProtectedRoute role="admin">
            <SimulationHub />
          </ProtectedRoute>
        }
      />
    </Routes>
  );
}

export default App;
