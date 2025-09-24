// src/components/ProtectedRoute.tsx
import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuthState } from 'react-firebase-hooks/auth';
import { auth } from '../firebase';
import { Box, CircularProgress } from '@mui/material';

// We need to install a helper library for this
// Run in your terminal: npm install react-firebase-hooks

const ProtectedRoute = ({ children }: { children: JSX.Element }) => {
  const [user, loading] = useAuthState(auth);

  if (loading) {
    // Show a loading spinner while Firebase is checking the auth state
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  if (!user) {
    // If not loading and no user, redirect to the login page
    return <Navigate to="/login" />;
  }

  // If user is logged in, show the page
  return children;
};

export default ProtectedRoute;