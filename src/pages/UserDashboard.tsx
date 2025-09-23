// src/pages/UserDashboard.tsx

import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db } from '../firebase';

const UserDashboard: React.FC = () => {
  const [user, setUser] = useState<any | null>(null);
  const [userData, setUserData] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (currentUser) {
        setUser(currentUser);
        const docRef = doc(db, "users", currentUser.uid);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          setUserData(docSnap.data());
        }
      } else {
        navigate('/');
      }
      setLoading(false);
    });
    return () => unsubscribe();
  }, [navigate]);

  const handleLogout = async () => {
    try {
      await signOut(auth);
      navigate('/');
    } catch (error) {
      console.error("Failed to log out:", error);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <h1 className="text-2xl font-semibold">Loading...</h1>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="bg-white p-6 rounded-lg shadow-md max-w-4xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-gray-800">User Dashboard</h1>
          <button
            onClick={handleLogout}
            className="bg-red-500 text-white px-4 py-2 rounded-md hover:bg-red-600 transition-colors"
          >
            Logout
          </button>
        </div>
        <p className="text-lg text-gray-600 mb-6">Welcome, {userData?.email}!</p>
        <p className="text-sm text-gray-500 mb-4">Your role: {userData?.role}</p>
        
        {/* Placeholder for Self-Condition Report Section */}
        <section className="bg-gray-50 p-4 rounded-lg border border-gray-200 mb-6">
          <h2 className="text-xl font-semibold text-gray-700 mb-4">Self-Condition Report</h2>
          <div className="bg-white p-4 rounded-md shadow-sm">
            <p className="text-gray-500">Log your daily mood here to track your progress.</p>
          </div>
        </section>

        {/* Placeholder for Resources Hub Section */}
        <section className="bg-gray-50 p-4 rounded-lg border border-gray-200">
          <h2 className="text-xl font-semibold text-gray-700 mb-4">Resources Hub</h2>
          <div className="bg-white p-4 rounded-md shadow-sm">
            <p className="text-gray-500">Access helpful guides, contacts, and coping strategies.</p>
          </div>
        </section>
      </div>
    </div>
  );
};

export default UserDashboard;