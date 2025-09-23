// src/App.tsx

import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';

// Import Components
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';

// Import Pages
import Login from './pages/Login';
import Signup from './pages/Signup';
import Dashboard from './pages/Dashboard';

function App() {
  return (
    <Router>
      {/* Task 3 Addition: The Navbar is placed here so it's visible on all pages */}
      <Navbar />
      
      {/* The main content area for your pages */}
      <main>
        {/* Task 2 Logic: The Routes component handles all the page navigation */}
        <Routes>
          {/* --- Public Routes --- */}
          {/* These routes are accessible to everyone, logged in or not. */}
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          
          {/* --- Protected Routes --- */}
          {/* The ProtectedRoute component wraps routes that require a user to be logged in. */}
          <Route element={<ProtectedRoute />}>
            <Route path="/dashboard" element={<Dashboard />} />
            {/* You can add more protected routes here later, like /chat or /resources */}
          </Route>

          {/* --- Fallback Route --- */}
          {/* This redirects the user from the root URL ("/") to the dashboard. 
              If they are not logged in, the ProtectedRoute will redirect them to /login. */}
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </main>
    </Router>
  );
}

export default App;
