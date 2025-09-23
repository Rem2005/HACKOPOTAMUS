// src/firebase.ts

import { initializeApp } from "firebase/app";
import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
} from "firebase/auth";
import { getFirestore, doc, setDoc, getDoc } from "firebase/firestore";

// Your web app's Firebase configuration
// IMPORTANT: Replace with your own Firebase project's configuration
const firebaseConfig = {
  apiKey: "AIzaSyYOUR_API_KEY",
  authDomain: "your-project-id.firebaseapp.com",
  projectId: "your-project-id",
  storageBucket: "your-project-id.appspot.com",
  messagingSenderId: "your-sender-id",
  appId: "your-app-id"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);

/**
 * Creates a new user with email, password, and role.
 * Also creates a user document in Firestore to store the role.
 */
export const signUpWithEmail = async (email, password, role) => {
  try {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;
    // Create a document in the 'users' collection
    await setDoc(doc(db, "users", user.uid), {
      uid: user.uid,
      email: user.email,
      role: role, // 'user' or 'counselor'
      createdAt: new Date(),
    });
    return user;
  } catch (error) {
    console.error("Error signing up:", error);
    throw error;
  }
};

/**
 * Signs in a user with email and password.
 */
export const logInWithEmail = async (email, password) => {
  try {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    return userCredential.user;
  } catch (error) {
    console.error("Error logging in:", error);
    throw error;
  }
};

/**
 * Fetches the user's role from Firestore.
 */
export const getUserRole = async (uid) => {
    const userDocRef = doc(db, "users", uid);
    const userDoc = await getDoc(userDocRef);
    if (userDoc.exists()) {
        return userDoc.data().role;
    } else {
        // Handle case where user doc might not exist yet
        console.error("No such user document!");
        return null;
    }
};

// src/firebase.ts
// ... (keep all the existing code)

import {
  // ... other imports
  signOut,
} from "firebase/auth";

// ... (existing functions: signUpWithEmail, logInWithEmail, getUserRole)

/**
 * Signs out the current user.
 */
export const logOut = () => {
  return signOut(auth);
};



// src/firebase.ts
// ... (keep all the existing code)

import {
  // ... other firestore imports
  collection,
  addDoc,
  serverTimestamp,
} from "firebase/firestore";

// ... (existing functions)

/**
 * Sends a message to a specific chat.
 * @param {string} chatId - The ID of the chat document.
 * @param {object} messageData - The message object.
 */
export const sendMessage = async (chatId, messageData) => {
  try {
    const messagesColRef = collection(db, "chats", chatId, "messages");
    await addDoc(messagesColRef, {
      ...messageData,
      createdAt: serverTimestamp(), // Use the server's timestamp
    });
  } catch (error) {
    console.error("Error sending message:", error);
  }
};
