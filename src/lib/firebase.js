import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getDatabase } from "firebase/database";

const firebaseConfig = {
  apiKey: "AIzaSyDq_0EB6owchGgAtssYiDh6x4dNQoLjAvM",
  authDomain: "travel-agency-faa82.firebaseapp.com",
  projectId: "travel-agency-faa82",
  storageBucket: "travel-agency-faa82.firebasestorage.app",
  messagingSenderId: "245656688796",
  appId: "1:245656688796:web:08a83b3e789e7827ce3559"
};

// Initialize Firebase only once
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
export const auth = getAuth(app);
export const db = getDatabase(app);
