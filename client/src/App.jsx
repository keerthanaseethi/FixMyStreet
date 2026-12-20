
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Unauthorized from "./pages/Unauthorized";
import IssueDetails from "./pages/IssueDetails";
import CitizenDashboard from "./pages/CitizenDashboard";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminIssues from "./pages/admin/AdminIssues";
import AdminIssueDetails from "./pages/admin/AdminIssueDetails";
import AdminDepartments from "./pages/admin/AdminDepartments";
import AdminStaff from "./pages/admin/AdminStaff";
import StaffDashboard from "./pages/staff/StaffDashboard";
import StaffIssues from "./pages/staff/StaffIssues";
import StaffIssueDetails from "./pages/staff/StaffIssueDetails";
import StaffHistory from "./pages/staff/StaffHistory";

import ReportIssue from "./components/ReportIssue";
import ProtectedRoute from "./components/ProtectedRoute";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />

        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/unauthorized" element={<Unauthorized />} />

        <Route
          path="/dashboard"
          element={
            <ProtectedRoute allowedRoles={["citizen"]}>
              <CitizenDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/report-issue"
          element={
            <ProtectedRoute allowedRoles={["citizen"]}>
              <ReportIssue />
            </ProtectedRoute>
          }
        />

        <Route
          path="/issues/:id"
          element={
            <ProtectedRoute allowedRoles={["citizen"]}>
              <IssueDetails />
            </ProtectedRoute>
          }
        />

        <Route path="/admin" element={<ProtectedRoute allowedRoles={["admin"]}><AdminDashboard /></ProtectedRoute>} />
        <Route path="/admin/issues" element={<ProtectedRoute allowedRoles={["admin"]}><AdminIssues /></ProtectedRoute>} />
        <Route path="/admin/issues/:id" element={<ProtectedRoute allowedRoles={["admin"]}><AdminIssueDetails /></ProtectedRoute>} />
        <Route path="/admin/departments" element={<ProtectedRoute allowedRoles={["admin"]}><AdminDepartments /></ProtectedRoute>} />
        <Route path="/admin/staff" element={<ProtectedRoute allowedRoles={["admin"]}><AdminStaff /></ProtectedRoute>} />

        <Route path="/staff" element={<ProtectedRoute allowedRoles={["staff"]}><StaffDashboard /></ProtectedRoute>} />
        <Route path="/staff/issues" element={<ProtectedRoute allowedRoles={["staff"]}><StaffIssues /></ProtectedRoute>} />
        <Route path="/staff/issues/:id" element={<ProtectedRoute allowedRoles={["staff"]}><StaffIssueDetails /></ProtectedRoute>} />
        <Route path="/staff/history" element={<ProtectedRoute allowedRoles={["staff"]}><StaffHistory /></ProtectedRoute>} />

        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App