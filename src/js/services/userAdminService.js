import { db, firebaseConfig } from "../config/firebaseConfig.js";

let secondaryApp = null;

function getSecondaryAuth() {
  if (secondaryApp) return secondaryApp.auth();

  const existing = firebase.apps.find((app) => app.name === "secondary");
  if (existing) {
    secondaryApp = existing;
  } else {
    secondaryApp = firebase.initializeApp(firebaseConfig, "secondary");
  }

  return secondaryApp.auth();
}

export async function createNewUserWithProfile({ email, password, name, phone }) {
  const secondaryAuth = getSecondaryAuth();

  const cred = await secondaryAuth.createUserWithEmailAndPassword(email, password);
  const uid = cred.user.uid;

  await db.collection("profiles").doc(uid).set({
    name: name || "",
    phone: phone || "",
    email,
    createdAt: new Date().toISOString(),
  });

  return uid;
}
