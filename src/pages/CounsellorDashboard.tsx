// src/pages/CounselorDashboard.tsx

import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db } from '../firebase';

const CounselorDashboard: React.FC = () => {
  const [user, setUser] = useState<any | null>(null);
  const [counselorData, setCounselorData] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (currentUser) {
        setUser(currentUser);
        const docRef = doc(db, "users", currentUser.uid);
        const docSnap = await getDoc(docRef);

        if (docSnap.exists()) {
          const userData = docSnap.data();
          if (userData?.role === 'counselor') {
            setCounselorData(userData);
          } else {
            console.log("Not a counselor, logging out.");
            await signOut(auth);
            navigate('/');
          }
        } else {
          console.log("User data not found, logging out.");
          await signOut(auth);
          navigate('/');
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
          <h1 className="text-3xl font-bold text-gray-800">Counselor Dashboard</h1>
          <button
            onClick={handleLogout}
            className="bg-red-500 text-white px-4 py-2 rounded-md hover:bg-red-600 transition-colors"
          >
            Logout
          </button>
        </div>
        <p className="text-lg text-gray-600 mb-6">Welcome, Counselor {counselorData?.email}!</p>
        <p className="text-sm text-gray-500 mb-4">Your role: {counselorData?.role}</p>

        {/* Placeholder for Pending Requests section */}
        <section className="bg-gray-50 p-4 rounded-lg border border-gray-200 mb-6">
          <h2 className="text-xl font-semibold text-gray-700 mb-4">Pending Chat Requests</h2>
          <div className="bg-white p-4 rounded-md shadow-sm">
            <p className="text-gray-500">No new requests at the moment.</p>
          </div>
        </section>

        {/* Placeholder for Active Chats section */}
        <section className="bg-gray-50 p-4 rounded-lg border border-gray-200">
          <h2 className="text-xl font-semibold text-gray-700 mb-4">Active Chats</h2>
          <div className="bg-white p-4 rounded-md shadow-sm">
            <p className="text-gray-500">No active chats.</p>
          </div>
        </section>
      </div>
    </div>
  );
};

export default CounselorDashboard;