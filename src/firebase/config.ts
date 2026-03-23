import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyDjlgyr6iWoTVVVSRmX2zHy2FxS0koHft4",
  authDomain: "block021filestage.firebaseapp.com",
  projectId: "block021filestage",
  storageBucket: "block021filestage.firebasestorage.app",
  messagingSenderId: "243062603305",
  appId: "1:243062603305:web:47e0264327b52e497ee638"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export default app;
