
import React from 'react';
import { Navigate } from 'react-router-dom';
import { getCurrentUser } from '../services/userService';

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const isAuthenticated = getCurrentUser() !== null;

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
};

export default ProtectedRoute;
