import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyAmKmyVOmhHX-nr7IN7CdH9x8qtbO-7FqU",
  authDomain: "divulgapiedadeoficial.firebaseapp.com",
  projectId: "divulgapiedadeoficial",
  storageBucket: "divulgapiedadeoficial.firebasestorage.app",
  messagingSenderId: "440016984215",
  appId: "1:440016984215:web:e7caa675fb976d0d3531d2",
  measurementId: "G-XSYK0Y9QWZ",
};

const app = initializeApp(firebaseConfig);
export const firebaseAuth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
