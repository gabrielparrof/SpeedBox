import "./config/firebaseConfig.js";
import {
  getShipmentByDocument,
  getShipmentByOrderNumber,
} from "./services/shipmentService.js";
import { normalizeDocument } from "./utils/formatters.js";
import { createShipmentCard } from "./ui/components.js";

const form = document.getElementById("tracking-form");
const typeSelect = document.getElementById("searchType");
const valueInput = document.getElementById("searchValue");
const container = document.getElementById("shipment-container");
const cardRoot = document.getElementById("shipment-card-root");
const noResultsEl = document.getElementById("no-results");
const btnLabel = document.getElementById("btn-label");
const btnSpinner = document.getElementById("btn-spinner");
const errorEl = document.getElementById("form-error");

function setLoading(isLoading) {
  if (!btnSpinner || !btnLabel) return;
  btnSpinner.classList.toggle("hidden", !isLoading);
  btnLabel.textContent = isLoading ? "Buscando..." : "Buscar";
}

function showError(msg) {
  if (!errorEl) return;
  errorEl.textContent = msg;
  errorEl.classList.remove("hidden");
}

function clearError() {
  if (!errorEl) return;
  errorEl.classList.add("hidden");
  errorEl.textContent = "";
}

// renderiza TODAS as entregas, não só a primeira
function renderShipments(shipments) {
  cardRoot.innerHTML = "";

  if (!shipments || shipments.length === 0) {
    container.classList.add("hidden");
    noResultsEl.classList.remove("hidden");
    noResultsEl.textContent =
      "Nenhuma entrega encontrada para os dados informados.";
    return;
  }

  // monta uma lista de cards
  shipments.forEach((s) => {
    cardRoot.innerHTML += createShipmentCard(s);
  });

  container.classList.remove("hidden");
  noResultsEl.classList.add("hidden");
}

if (form) {
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    clearError();
    setLoading(true);

    container.classList.add("hidden");
    noResultsEl.classList.remove("hidden");
    noResultsEl.textContent = "Buscando informações da sua entrega...";

    const type = typeSelect.value;
    let value = valueInput.value.trim();

    if (!value) {
      setLoading(false);
      showError("Informe um dado para busca.");
      return;
    }

    try {
      let shipments = [];

      if (type === "document") {
        value = normalizeDocument(value);
        shipments = await getShipmentByDocument(value);
      } else {
        shipments = await getShipmentByOrderNumber(value);
      }

      renderShipments(shipments);
    } catch (err) {
      console.error("Erro ao buscar entrega:", err);
      showError("Erro ao buscar entrega. Tente novamente.");
    } finally {
      setLoading(false);
    }
  });
}
