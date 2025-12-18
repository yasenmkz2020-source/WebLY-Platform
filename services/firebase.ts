import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyCZEhKquD6d4wmlvudcVFOHsD0q8PhBgP4",
  authDomain: "webly-3174a.firebaseapp.com",
  projectId: "webly-3174a",
  storageBucket: "webly-3174a.firebasestorage.app",
  messagingSenderId: "118647620744",
  appId: "1:118647620744:web:85e0d99cd0c0393e998b3d"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
