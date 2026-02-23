import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider, EmailAuthProvider } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyALnkiOF547OnmBZ5NPgdtfByAwEiJHYaI",
  authDomain: "divulga-caratinga.firebaseapp.com",
  projectId: "divulga-caratinga",
  storageBucket: "divulga-caratinga.firebasestorage.app",
  messagingSenderId: "168443906017",
  appId: "1:168443906017:web:e415e3c580febddbb1f4a0",
};

const app = initializeApp(firebaseConfig);
export const firebaseAuth = getAuth(app);

export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: "select_account" });

export const emailProvider = new EmailAuthProvider();
