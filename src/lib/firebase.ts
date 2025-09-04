
import { initializeApp, getApp, getApps } from "firebase/app";

const firebaseConfig = {
  "projectId": "railz-f0by9",
  "appId": "1:784215311169:web:47b794d15089bea03f17c0",
  "storageBucket": "railz-f0by9.firebasestorage.app",
  "apiKey": "AIzaSyB8K1DpnKP1-FFIw35ePUXE-FAmD88TaC0",
  "authDomain": "railz-f0by9.firebaseapp.com",
  "measurementId": "",
  "messagingSenderId": "784215311169"
};

// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();

export { app };
