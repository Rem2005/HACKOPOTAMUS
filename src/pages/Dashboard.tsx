// src/pages/Dashboard.tsx

import React, { useEffect, useState } from 'react';
import { useAuthState } from 'react-firebase-hooks/auth';
import { auth, getUserRole } from '../firebase';
import UserDashboard from './UserDashboard';
import CounselorDashboard from './CounselorDashboard';

const Dashboard = () => {
  const [user, loadingAuth] = useAuthState(auth);
  const [role, setRole] = useState<string | null>(null);
  const [loadingRole, setLoadingRole] = useState(true);

  useEffect(() => {
    const fetchRole = async () => {
      if (user) {
        const userRole = await getUserRole(user.uid);
        setRole(userRole);
        setLoadingRole(false);
      }
    };

    fetchRole();
  }, [user]);

  if (loadingAuth || loadingRole) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p>Loading...</p>
      </div>
    );
  }

  // Conditionally render the dashboard based on the role
  if (role === 'user') {
    return <UserDashboard />;
  }

  if (role === 'counselor') {
    return <CounselorDashboard />;
  }

  // Fallback or error state
  return (
    <div className="min-h-screen flex items-center justify-center">
      <p>Could not determine user role. Please contact support.</p>
    </div>
  );
};

export default Dashboard;
