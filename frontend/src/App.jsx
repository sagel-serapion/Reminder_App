import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/protectedroute";
import Layout from "./components/layout/Layout";

import LoginPage      from "./pages/LoginPage";
import SignupPage from "./pages/signupPage";
import Dashboard      from "./pages/Dashboard";
import ProfilePage    from "./pages/dashboard/ProfilePage";
import MyEventsPage   from "./pages/dashboard/MyEventsPage";
import SchedulerPage      from "./pages/dashboard/SchedulerPage";
import ReAssignRolePage from "./pages/dashboard/ReassignRolePage";
import AnnouncementPage  from "./pages/dashboard/AnnouncementPage";



export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>

          {/* Public */}
          <Route path="/login"  element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />

          {/* USER */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute role="USER">
                <Layout />
              </ProtectedRoute>
            }
          >
            <Route index          element={<Dashboard />} />
            <Route path="profile" element={<ProfilePage />} />
            <Route path="events"  element={<MyEventsPage />} />
          </Route>

          {/* ADMIN */}
          <Route
            path="/dashboard/admin"
            element={
              <ProtectedRoute role="ADMIN">
                <Layout />
              </ProtectedRoute>
            }
          >
            <Route index            element={<Dashboard />} />
            <Route path="profile"   element={<ProfilePage />} />
            <Route path="events"    element={<MyEventsPage />} />
            <Route path="scheduler" element={<SchedulerPage />} />
            <Route path="reassign"      element={<ReAssignRolePage />} />
            <Route path="announcements" element={< AnnouncementPage/>} />
          </Route>

          {/* Catch-all */}
          <Route path="*" element={<Navigate to="/login" replace />} />

        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}