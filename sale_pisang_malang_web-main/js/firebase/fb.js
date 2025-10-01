// config.js
import { initializeApp } from "https://www.gstatic.com/firebasejs/11.1.0/firebase-app.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/11.1.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "GANTI_DENGAN_YANG_BARU_DARI_FIREBASE",
  authDomain: "sale-pisang-malang-33409.firebaseapp.com",
  projectId: "sale-pisang-malang-33409",
  storageBucket: "sale-pisang-malang-33409.appspot.com",
  messagingSenderId: "1039082853899",
  appId: "GANTI_DENGAN_YANG_BARU",
  measurementId: "G-GANTI_DENGAN_YANG_BARU"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
