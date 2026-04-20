import React from 'react';
import { Navigate } from 'react-router';
import { useAuth } from '../contexts/AuthContext';
import type { UserRole } from '../types';

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles: UserRole[];
}

export function ProtectedRoute({ children, allowedRoles }: ProtectedRouteProps) {
  const { user, isAuthenticated } = useAuth();

  // If not authenticated, redirect to login
  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />;
  }

  // Check if user's role is allowed
  if (!allowedRoles.includes(user.RoleName)) {
    // Redirect to their appropriate dashboard
    switch (user.RoleName) {
      case 'Student':
        return <Navigate to="/student" replace />;
      case 'Professor':
        return <Navigate to="/faculty" replace />;
      case 'Secretary':
        return <Navigate to="/admin" replace />;
      case 'SuperAdmin':
        return <Navigate to="/superadmin" replace />;
      default:
        return <Navigate to="/login" replace />;
    }
  }

  return <>{children}</>;
}
