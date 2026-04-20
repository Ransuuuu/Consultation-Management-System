import { createBrowserRouter } from "react-router";
import { Root } from "./components/Root";
import { LandingPage } from "./components/LandingPage";
import { LoginPage } from "./components/LoginPage";
import { SuperAdminDashboard } from "./components/SuperAdminDashboard";
import { AdminDashboard } from "./components/AdminDashboard";
import { FacultyDashboard } from "./components/FacultyDashboard";
import { StudentDashboard } from "./components/StudentDashboard";
import { NotFound } from "./components/NotFound";
import { ProtectedRoute } from "./components/ProtectedRoute";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: Root,
    children: [
      { index: true, Component: LandingPage },
      { path: "login", Component: LoginPage },
      { 
        path: "superadmin", 
        element: (
          <ProtectedRoute allowedRoles={['SuperAdmin']}>
            <SuperAdminDashboard />
          </ProtectedRoute>
        )
      },
      { 
        path: "admin", 
        element: (
          <ProtectedRoute allowedRoles={['SuperAdmin', 'Secretary']}>
            <AdminDashboard />
          </ProtectedRoute>
        )
      },
      { 
        path: "faculty", 
        element: (
          <ProtectedRoute allowedRoles={['SuperAdmin', 'Professor']}>
            <FacultyDashboard />
          </ProtectedRoute>
        )
      },
      { 
        path: "student", 
        element: (
          <ProtectedRoute allowedRoles={['SuperAdmin', 'Student']}>
            <StudentDashboard />
          </ProtectedRoute>
        )
      },
      { path: "*", Component: NotFound },
    ],
  },
]);