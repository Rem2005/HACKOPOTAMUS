// src/pages/UserDashboard.tsx

import React from 'react';
import { useNavigate } from 'react-router-dom';
import { logOut } from '../firebase';

const UserDashboard = () => {
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logOut();
      navigate('/login');
    } catch (error) {
      console.error('Failed to log out', error);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-4xl mx-auto bg-white rounded-lg shadow-md p-6">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold text-gray-800">User Dashboard</h1>
          <button
            onClick={handleLogout}
            className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-md hover:bg-red-700 focus:outline-none"
          >
            Logout
          </button>
        </div>
        <p className="text-gray-600">Welcome! Here you can find resources and connect with counselors.</p>
        {/* Future components like Chat.tsx and Resources listing will go here */}
      </div>
    </div>
  );
};

export default UserDashboard;
