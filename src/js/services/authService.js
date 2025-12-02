import { auth } from "../config/firebaseConfig.js";

export function login(email, password) {
  return auth.signInWithEmailAndPassword(email, password);
}

export function onAuthChange(callback) {
  return auth.onAuthStateChanged(callback);
}

export function logout() {
  return auth.signOut();
}
