// src/firebase.js
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyCdpL2S028EYJfuJoa9BEZoGveTz5w78uE",
  authDomain: "vivah-app-3686a.firebaseapp.com",
  projectId: "vivah-app-3686a",
  storageBucket: "vivah-app-3686a.firebasestorage.app",
  messagingSenderId: "85381374036",
  appId: "1:85381374036:web:abe05cf9bb4a1829144dc1",
  measurementId: "G-7PFC1MEMW8"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export default app;