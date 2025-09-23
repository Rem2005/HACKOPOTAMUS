// src/components/ProtectedRoute.tsx

import React from 'react';
import { useAuthState } from 'react-firebase-hooks/auth';
import { Navigate, Outlet } from 'react-router-dom';
import { auth } from '../firebase';

const ProtectedRoute = () => {
  const [user, loading] = useAuthState(auth);

  if (loading) {
    // You can show a loading spinner here
    return <div>Loading...</div>;
  }

  if (!user) {
    // If no user is logged in, redirect to the login page
    return <Navigate to="/login" replace />;
  }

  // If user is logged in, render the child route content
  return <Outlet />;
};

export default ProtectedRoute;
