import { db } from "../config/firebaseConfig.js";

const COLLECTION = "shipments";

function mapDocs(snapshot) {
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
}

export async function createShipment(data) {
  const now = new Date().toISOString();
  const payload = {
    ...data,
    lastUpdate: now,
    history: Array.isArray(data.history) ? data.history : []
  };
  const ref = await db.collection(COLLECTION).add(payload);
  const snap = await ref.get();
  return { id: snap.id, ...snap.data() };
}

export async function getShipmentByDocument(document) {
  const snap = await db
    .collection(COLLECTION)
    .where("customerDocument", "==", document)
    .limit(100)
    .get();
  return mapDocs(snap);
}

export async function getShipmentByOrderNumber(orderNumber) {
  const snap = await db
    .collection(COLLECTION)
    .where("orderNumber", "==", orderNumber)
    .limit(100)
    .get();
  return mapDocs(snap);
}

export async function getAllShipments() {
  const snap = await db
    .collection(COLLECTION)
    .orderBy("lastUpdate", "desc")
    .limit(500)
    .get();
  return mapDocs(snap);
}

export async function getShipmentsByDateRange(startIso, endIso) {
  const snap = await db
    .collection(COLLECTION)
    .where("lastUpdate", ">=", startIso)
    .where("lastUpdate", "<=", endIso)
    .orderBy("lastUpdate", "desc")
    .get();
  return mapDocs(snap);
}

// ainda deixo essa aqui caso algum código mais antigo use só pra status
export async function updateShipmentStatus(id, status) {
  const now = new Date().toISOString();
  const ref = db.collection(COLLECTION).doc(id);
  await ref.update({ status, lastUpdate: now });
  const snap = await ref.get();
  return { id: snap.id, ...snap.data() };
}

// Atualização completa (campos diversos)
export async function updateShipment(id, data) {
  const now = new Date().toISOString();
  const ref = db.collection(COLLECTION).doc(id);

  // nunca salva o id dentro do documento
  const { id: _, ...payload } = data || {};

  await ref.update({
    ...payload,
    lastUpdate: now,
  });

  const snap = await ref.get();
  return { id: snap.id, ...snap.data() };
}

// Exclusão de entrega
export async function deleteShipment(id) {
  const ref = db.collection(COLLECTION).doc(id);
  await ref.delete();
}
