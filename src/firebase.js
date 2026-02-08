// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyBzezj0_FquNH0Z0xlchrwKpk5rqlNFdLU",
  authDomain: "kanbanboard-6dff8.firebaseapp.com",
  projectId: "kanbanboard-6dff8",
  storageBucket: "kanbanboard-6dff8.firebasestorage.app",
  messagingSenderId: "78515585018",
  appId: "1:78515585018:web:2e6336edddb460c457ae43",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

export { auth, db };
export default app;
