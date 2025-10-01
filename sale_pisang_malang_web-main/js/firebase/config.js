// config.js
import { initializeApp } from "https://www.gstatic.com/firebasejs/9.6.10/firebase-app.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/9.6.10/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "PASTE_DARI_WEBAPP",
  authDomain: "sale-pisang-malang-33409.firebaseapp.com",
  projectId: "sale-pisang-malang-33409",
  storageBucket: "sale-pisang-malang-33409.appspot.com",
  messagingSenderId: "1039082853899",
  appId: "1:1039082853899:web:PASTE_DARI_WEBAPP",
  measurementId: "G-PASTE_DARI_WEBAPP"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
