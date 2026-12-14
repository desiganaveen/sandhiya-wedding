// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyCAMu6UlgjvazaLTM46HowUYOJUExuyvs0",
  authDomain: "sandhiya-chithravel-wedding.firebaseapp.com",
  projectId: "sandhiya-chithravel-wedding",
  storageBucket: "sandhiya-chithravel-wedding.firebasestorage.app",
  messagingSenderId: "371420067283",
  appId: "1:371420067283:web:d060dd6df8f67732146b26",
  measurementId: "G-VBH4B10JF4"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
