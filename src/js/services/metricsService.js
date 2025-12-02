import { db } from "../config/firebaseConfig.js";

const SHIPMENTS_COLLECTION = "shipments";
const PROFILES_COLLECTION = "profiles";

function mapShipments(snapshot) {
  return snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
}

function countByStatus(shipments, targetStatus) {
  const needle = (targetStatus || "").toUpperCase();
  return shipments.filter(
    (s) => (s.status || "").toUpperCase() === needle
  ).length;
}

// Usado no painel de entregas (paineldeentregas.html)
export async function getBasicMetrics() {
  const snap = await db.collection(SHIPMENTS_COLLECTION).get();
  const all = mapShipments(snap);
  const total = all.length;

  return {
    total,
    emTransito: countByStatus(all, "EM TRANSITO"),
    entregue: countByStatus(all, "ENTREGUE"),
    atrasado: countByStatus(all, "ATRASADO"),
    extraviado: countByStatus(all, "EXTRAVIADO"),
  };
}

// Usado no MENU (cards pequenos de resumo)
export async function getMenuMetrics() {
  const [shipSnap, profileSnap] = await Promise.all([
    db.collection(SHIPMENTS_COLLECTION).get(),
    db.collection(PROFILES_COLLECTION).get(),
  ]);

  const shipments = mapShipments(shipSnap);
  const totalShipments = shipments.length;

  const inTransit = countByStatus(shipments, "EM TRANSITO");
  const delivered = countByStatus(shipments, "ENTREGUE");
  const totalCustomers = profileSnap.size;

  return {
    totalShipments,
    inTransit,
    delivered,
    totalCustomers,
  };
}
