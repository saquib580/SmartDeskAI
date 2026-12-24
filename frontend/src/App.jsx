
import { Navigate, Route, Routes } from "react-router-dom";

import MainLayout from "./components/layout/MainLayout";
import ProtectedRoute from "./components/auth/ProtectedRoute";

import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Tickets from "./pages/Tickets";
import KnowledgeBase from "./pages/KnowledgeBase";
import AIAssistant from "./pages/AIAssistant";
import Analytics from "./pages/Analytics";
import Settings from "./pages/Settings";
import NotFound from "./pages/NotFound";
import CreateTicket from "./pages/CreateTicket";

// User Management pages
import UserManagement from "./pages/users/UserManagement";
import CreateUser from "./pages/users/CreateUser";
import UsersList from "./pages/users/UsersList";
import UserDetails from "./pages/users/UserDetails";
import RolesPermissions from "./pages/users/RolesPermissions";

import { useAuth } from "./context/AuthContext";

function App() {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="auth-loading">
        <div className="auth-spinner" />
        <p>Loading SmartDesk AI...</p>
      </div>
    );
  }

  return (
    <Routes>
      <Route
        path="/login"
        element={
          isAuthenticated
            ? <Navigate to="/dashboard" replace />
            : <Login />
        }
      />

      <Route element={<ProtectedRoute />}>
        <Route element={<MainLayout />}>
          <Route
            path="/"
            element={<Navigate to="/dashboard" replace />}
          />

          {/* Main workspace */}
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/tickets" element={<Tickets />} />
          <Route path="/knowledge-base" element={<KnowledgeBase />} />
          <Route path="/ai-assistant" element={<AIAssistant />} />
          <Route path="/analytics" element={<Analytics />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="/create-ticket" element={<CreateTicket />} />

          {/* User Management */}
          <Route
            path="/user-management"
            element={<UserManagement />}
          />

          <Route
            path="/user-management/create"
            element={<CreateUser />}
          />

          <Route
            path="/user-management/list"
            element={<UsersList />}
          />

          <Route
            path="/user-management/:userId"
            element={<UserDetails />}
          />

          <Route
            path="/user-management/roles"
            element={<RolesPermissions />}
          />

          {/* Keep wildcard route last */}
          <Route path="*" element={<NotFound />} />
        </Route>
      </Route>
    </Routes>
  );
}

export default App;
