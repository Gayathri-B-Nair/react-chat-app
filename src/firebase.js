import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth, GoogleAuthProvider } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyCqxZRyJCWllyxLvp4-67LQwioFrFuGRP0",
  authDomain: "chatroom-1f975.firebaseapp.com",
  projectId: "chatroom-1f975",
  storageBucket: "chatroom-1f975.firebasestorage.app",
  messagingSenderId: "642370656600",
  appId: "1:642370656600:web:bd0c30cd44bdc448f72d2d",
  measurementId: "G-3YS65PP9W8"
};

const app = initializeApp(firebaseConfig);

export const db = getFirestore(app);
export const auth = getAuth(app);
export const provider = new GoogleAuthProvider();