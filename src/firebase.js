// src/firebase.js
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyAqNmdPNqCeO-XMFdojcUv3ZBP_n2Dpupg",
  authDomain: "laporpungli-63fbe.firebaseapp.com",
  projectId: "laporpungli-63fbe",
  storageBucket: "laporpungli-63fbe.firebasestorage.app",
  messagingSenderId: "932352299074",
  appId: "1:932352299074:web:f09c92b9fcbc07fcb51ddb",
  measurementId: "G-CSHYN61P0Z"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
