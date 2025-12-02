import { db, auth } from "../config/firebaseConfig.js";

const COLLECTION = "profiles";

export async function getCurrentUserProfile() {
  const user = auth.currentUser;
  if (!user) throw new Error("Usuário não autenticado");
  const ref = db.collection(COLLECTION).doc(user.uid);
  const snap = await ref.get();
  if (!snap.exists) return null;
  return { id: snap.id, ...snap.data() };
}

export async function saveCurrentUserProfile(profile) {
  const user = auth.currentUser;
  if (!user) throw new Error("Usuário não autenticado");
  const ref = db.collection(COLLECTION).doc(user.uid);
  await ref.set(profile, { merge: true });
}
