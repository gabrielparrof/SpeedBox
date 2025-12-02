import { db } from "../config/firebaseConfig.js";

const COLLECTION = "shipments";

function mapDoc(doc) {
  return { id: doc.id, ...doc.data() };
}

export async function getShipmentByOrderNumber(orderNumber) {
  const snapshot = await db
    .collection(COLLECTION)
    .where("orderNumber", "==", orderNumber)
    .limit(1)
    .get();

  if (snapshot.empty) return null;
  return mapDoc(snapshot.docs[0]);
}

export async function getShipmentsByDocument(document) {
  const snapshot = await db
    .collection(COLLECTION)
    .where("customerDocument", "==", document)
    .orderBy("lastUpdate", "desc")
    .limit(5)
    .get();

  if (snapshot.empty) return [];
  return snapshot.docs.map(mapDoc);
}

export function getHistory(shipment) {
  if (!shipment || !Array.isArray(shipment.history)) return [];
  return [...shipment.history].sort((a, b) => {
    const da = new Date(a.timestamp || 0).getTime();
    const dbt = new Date(b.timestamp || 0).getTime();
    return dbt - da;
  });
}
