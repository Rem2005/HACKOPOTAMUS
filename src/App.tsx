// src/App.tsx
import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import HomePage from './pages/HomePage';
import Login from './pages/Login';
import Signup from './pages/Signup';
import UserDashboard from './pages/UserDashboard';
import CounselorDashboard from './pages/CounsellorDashboard';
import UserChatInterface from './pages/UserChatInterface';
import CounselorChatInterface from './pages/CounselorChatInterface';
import ProtectedRoute from './components/ProtectedRoute';
import { usePresence } from './hooks/userPresence';
import { Typography, Box } from '@mui/material';

class ErrorBoundary extends React.Component {
  state = { error: null };
  static getDerivedStateFromError(error) {
    return { error };
  }
  render() {
    if (this.state.error) {
      return (
        <Box sx={{ p: 2, textAlign: 'center' }}>
          <Typography color="error">Error: {this.state.error.message}</Typography>
        </Box>
      );
    }
    return this.props.children;
  }
}

const App: React.FC = () => {
  usePresence();

  return (
    <ErrorBoundary>
      <Router>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route
            path="/user-dashboard"
            element={
              <ProtectedRoute>
                <UserDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/counselor-dashboard"
            element={
              <ProtectedRoute>
                <CounselorDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/chat/:chatId"
            element={
              <ProtectedRoute>
                <UserChatInterface />
              </ProtectedRoute>
            }
          />
          <Route
            path="/counselor-chat/:chatId"
            element={
              <ProtectedRoute>
                <CounselorChatInterface />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<Typography>404: Page Not Found</Typography>} />
        </Routes>
      </Router>
    </ErrorBoundary>
  );
};

export default App;