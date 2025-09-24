// src/firebase.ts

// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";
import { getAnalytics } from "firebase/analytics";
import { getDatabase } from "firebase/database"; // <-- ADD THIS LINE

// Your web app's Firebase configuration (unchanged)
const firebaseConfig = {
  apiKey: "AIzaSyDzDwxq-KAD9PlWV40yiFMy9dk1LALApZk",
  authDomain: "hackopotamus-2a6fe.firebaseapp.com",
  projectId: "hackopotamus-2a6fe",
  storageBucket: "hackopotamus-2a6fe.appspot.com",
  messagingSenderId: "126681131268",
  appId: "1:126681131268:web:16fa85cd863bc3c6fec851",
  measurementId: "G-2QZZXR3D86"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize and export the services you will use
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
export const analytics = getAnalytics(app);
export const rtdb = getDatabase(app); // <-- AND ADD THIS LINE