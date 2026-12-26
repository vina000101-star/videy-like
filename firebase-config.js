import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import { getDatabase } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-database.js";
import { getStorage } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-storage.js";
const firebaseConfig = {
  apiKey: "AIzaSyCeTO-EP7CoQyFrbEpsc5QF-qW3ST3IGTo",
  authDomain: "asentas-4fda5.firebaseapp.com",
  databaseURL: "https://asentas-4fda5-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "asentas-4fda5",
  storageBucket: "asentas-4fda5.appspot.com",
  messagingSenderId: "000000000000",
  appId: "1:000000000000:web:xxxxxxxx"
};
const app = initializeApp(firebaseConfig);
export const db = getDatabase(app);
export const storage = getStorage(app);
