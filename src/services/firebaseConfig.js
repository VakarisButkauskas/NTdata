import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: 'AIzaSyBY_VcM_eBH1nZPE8jjk7Tqygk0WeIXw4s',
  authDomain: 'ntdata-ff9d6.firebaseapp.com',
  projectId: 'ntdata-ff9d6',
  storageBucket: 'ntdata-ff9d6.firebasestorage.app',
  messagingSenderId: '661901020807',
  appId: '1:661901020807:web:d9dc4b5a3018f39ec2f222',
  measurementId: 'G-SR9CQC6F94'
};

const app = initializeApp(firebaseConfig);

export const db = getFirestore(app);
