// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

// Your web app's Firebase configuration with active uploaded keys
const firebaseConfig = {
  apiKey: "AIzaSyA3fmWAXMmtAB0FNbX4ouWUmYb5RJl6JEo",
  authDomain: "loaproapi.firebaseapp.com",
  projectId: "loaproapi",
  storageBucket: "loaproapi.firebasestorage.app",
  messagingSenderId: "397333231941",
  appId: "1:397333231941:web:68c9dc297be9926602a62c",
  measurementId: "G-LP5Z02LDQW"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Restore secure exports for other services
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);