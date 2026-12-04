import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyC14obacV03LDwaPpAg7CLOw7R7joQqkFA",
  authDomain: "nashe-vremya-12bd8.firebaseapp.com",
  projectId: "nashe-vremya-12bd8",
  storageBucket: "nashe-vremya-12bd8.firebasestorage.app",
  messagingSenderId: "722746994117",
  appId: ":722746994117:web:828a395f1989097aa4efac"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
