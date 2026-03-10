// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from 'firebase/storage';

// Your web app's Firebase configuration
const firebaseConfig = {
    apiKey: "AIzaSyDxpI3RID9NpJZnfXMqWIdVHFu24OP4lVs",
    authDomain: "x-aid-bdcbc.firebaseapp.com",
    projectId: "x-aid-bdcbc",
    // Use the default App Engine storage bucket domain (appspot.com)
    storageBucket: "x-aid-bdcbc.appspot.com",
    messagingSenderId: "563875247299",
    appId: "1:563875247299:web:7fe02d163cef4ac725de76"
  };

  
// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
export default app;

