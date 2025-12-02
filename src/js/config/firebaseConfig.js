// Configuração SpeedBox
const firebaseConfig = {
  apiKey: "AIzaSyBSLCfC0GzCYGe4nf-wh1-jhOic9WdGEQA",
  authDomain: "speedbox-5a41f.firebaseapp.com",
  projectId: "speedbox-5a41f",
  storageBucket: "speedbox-5a41f.firebasestorage.app",
  messagingSenderId: "418094628002",
  appId: "1:418094628002:web:406426699568a1c037ebfb"
};

if (!firebase.apps.length) {
  firebase.initializeApp(firebaseConfig);
}

const db = firebase.firestore();
const auth = firebase.auth();

export { db, auth, firebaseConfig };
