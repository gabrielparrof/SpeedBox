import "./config/firebaseConfig.js";
import { onAuthChange, logout } from "./services/authService.js";
import {
  getAllShipments,
  getShipmentByDocument,
  getShipmentByOrderNumber,
  getShipmentsByDateRange,
  updateShipment,
  deleteShipment,
} from "./services/shipmentService.js";
import { getBasicMetrics } from "./services/metricsService.js";
import { createMetricCard, createShipmentRow } from "./ui/components.js";
import { normalizeDocument } from "./utils/formatters.js";
import { openModal, closeModal } from "./ui/modal.js";

const userEmailEl = document.getElementById("user-email");
const logoutBtn = document.getElementById("logout-btn");
const metricsRoot = document.getElementById("metrics-root");
const tableBody = document.getElementById("shipments-table-body");
const emptyEl = document.getElementById("shipments-empty");

const searchDocInput = document.getElementById("search-doc");
const searchOrderInput = document.getElementById("search-order");
const btnSearch = document.getElementById("btn-search");
const btnShowAll = document.getElementById("btn-show-all");

const filterTypeSelect = document.getElementById("filter-type");
const filterDateInput = document.getElementById("filter-date");
const btnApplyFilter = document.getElementById("btn-apply-filter");
const btnClearFilter = document.getElementById("btn-clear-filter");

const btnExportCsv = document.getElementById("btn-export-csv");
const btnExportPdf = document.getElementById("btn-export-pdf");

let currentShipments = [];

function requireAuth() {
  onAuthChange((user) => {
    if (!user) {
      window.location.href = "index.html";
      return;
    }
    if (userEmailEl) userEmailEl.textContent = user.email || "";
    initDashboard();
  });
}

async function initDashboard() {
  await Promise.all([loadMetrics(), loadShipmentsDefault()]);
}

async function loadMetrics() {
  try {
    const metrics = await getBasicMetrics();
    metricsRoot.innerHTML = "";
    metricsRoot.innerHTML += createMetricCard("Cargas cadastradas", metrics.total);
    metricsRoot.innerHTML += createMetricCard("Em trânsito", metrics.emTransito);
    metricsRoot.innerHTML += createMetricCard("Entregues", metrics.entregue);
    metricsRoot.innerHTML += createMetricCard("Atrasadas", metrics.atrasado);
  } catch (err) {
    console.error("Erro ao carregar métricas:", err);
    metricsRoot.innerHTML = '<p class="text-xs text-red-500">Erro ao carregar métricas.</p>';
  }
}

async function loadShipmentsDefault() {
  try {
    const shipments = await getAllShipments();
    renderShipments(shipments, true);
  } catch (err) {
    console.error("Erro ao carregar entregas:", err);
    showShipmentsError();
  }
}

function renderShipments(shipments, isInitial = false) {
  currentShipments = shipments || [];
  tableBody.innerHTML = "";

  if (!shipments.length) {
    emptyEl.classList.remove("hidden");
    emptyEl.textContent = isInitial
      ? "Preencha as informações para visualizar os dados da sua entrega."
      : "Nenhuma entrega encontrada para os filtros informados.";
    return;
  }
  emptyEl.classList.add("hidden");
  shipments.forEach((s) => {
    tableBody.innerHTML += createShipmentRow(s);
  });
}

function showShipmentsError() {
  tableBody.innerHTML = `
    <tr>
      <td colspan="7" class="px-3 py-2 text-[11px] text-red-500">
        Erro ao carregar as entregas. Tente novamente mais tarde.
      </td>
    </tr>
  `;
}

async function handleSearch() {
  const doc = searchDocInput.value.trim();
  const order = searchOrderInput.value.trim();

  if (!doc && !order) {
    await loadShipmentsDefault();
    return;
  }

  try {
    let shipments = [];
    if (order) {
      shipments = await getShipmentByOrderNumber(order);
    } else if (doc) {
      const normalized = normalizeDocument(doc);
      shipments = await getShipmentByDocument(normalized);
    }
    renderShipments(shipments);
  } catch (err) {
    console.error("Erro na busca:", err);
    showShipmentsError();
  }
}

function getDateRangeFromInput() {
  const raw = filterDateInput.value;
  if (!raw) return null;
  const type = filterTypeSelect.value || "month";
  const d = new Date(raw + "T00:00:00");
  if (isNaN(d.getTime())) return null;

  if (type === "day") {
    const start = new Date(d);
    const end = new Date(d);
    end.setDate(end.getDate() + 1);
    return { startIso: start.toISOString(), endIso: end.toISOString() };
  }

  const start = new Date(d.getFullYear(), d.getMonth(), 1);
  const end = new Date(d.getFullYear(), d.getMonth() + 1, 1);
  return { startIso: start.toISOString(), endIso: end.toISOString() };
}

async function handleApplyFilter() {
  try {
    const range = getDateRangeFromInput();
    if (!range) {
      await loadShipmentsDefault();
      return;
    }
    const shipments = await getShipmentsByDateRange(range.startIso, range.endIso);
    renderShipments(shipments);
  } catch (err) {
    console.error("Erro ao aplicar filtro:", err);
    showShipmentsError();
  }
}

async function handleClearFilter() {
  filterDateInput.value = "";
  await loadShipmentsDefault();
}

// --------- Modal de detalhes com EDIÇÃO COMPLETA e EXCLUSÃO ---------

function isoToDateInput(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  if (isNaN(d.getTime())) return "";
  return d.toISOString().slice(0, 10);
}

function openShipmentDetailsModal(shipment) {
  const address = shipment.address || {};
  const statusOptions = [
    "PEDIDO CADASTRADO",
    "EM TRANSITO",
    "ENTREGUE",
    "ATRASADO",
    "EXTRAVIADO",
  ];

  openModal(`
    <form id="modal-edit-form" class="space-y-3 text-xs">
      <div class="grid grid-cols-2 gap-3">
        <div>
          <p class="text-[11px] text-purple-500 mb-1">Nº do Pedido</p>
          <input id="modal-orderNumber"
                 class="w-full rounded-full border border-purple-300 px-3 py-1.5"
                 />
        </div>
        <div>
          <p class="text-[11px] text-purple-500 mb-1">Documento do cliente</p>
          <input id="modal-doc"
                 class="w-full rounded-full border border-purple-300 px-3 py-1.5"
                 />
        </div>
      </div>

      <div class="grid grid-cols-2 gap-3">
        <div>
          <p class="text-[11px] text-purple-500 mb-1">Destinatário</p>
          <input id="modal-recipientName"
                 class="w-full rounded-full border border-purple-300 px-3 py-1.5"
                 />
        </div>
        <div>
          <p class="text-[11px] text-purple-500 mb-1">Status</p>
          <select id="modal-status"
                  class="w-full rounded-full border border-purple-300 px-3 py-1.5">
            ${statusOptions
              .map((opt) => `<option value="${opt}">${opt}</option>`)
              .join("")}
          </select>
        </div>
      </div>

      <div>
        <p class="text-[11px] text-purple-500 mb-1">Descrição</p>
        <textarea id="modal-description"
          class="w-full rounded-2xl border border-purple-300 px-3 py-1.5 min-h-[60px]"></textarea>
      </div>

      <div class="grid grid-cols-3 gap-3">
        <div>
          <p class="text-[11px] text-purple-500 mb-1">CEP</p>
          <input id="modal-cep"
                 class="w-full rounded-full border border-purple-300 px-3 py-1.5" />
        </div>
        <div>
          <p class="text-[11px] text-purple-500 mb-1">Cidade</p>
          <input id="modal-city"
                 class="w-full rounded-full border border-purple-300 px-3 py-1.5" />
        </div>
        <div>
          <p class="text-[11px] text-purple-500 mb-1">UF</p>
          <input id="modal-state"
                 class="w-full rounded-full border border-purple-300 px-3 py-1.5" />
        </div>
      </div>

      <div class="grid grid-cols-3 gap-3">
        <div class="col-span-2">
          <p class="text-[11px] text-purple-500 mb-1">Rua</p>
          <input id="modal-street"
                 class="w-full rounded-full border border-purple-300 px-3 py-1.5" />
        </div>
        <div>
          <p class="text-[11px] text-purple-500 mb-1">Número</p>
          <input id="modal-number"
                 class="w-full rounded-full border border-purple-300 px-3 py-1.5" />
        </div>
      </div>

      <div>
        <p class="text-[11px] text-purple-500 mb-1">Bairro</p>
        <input id="modal-district"
               class="w-full rounded-full border border-purple-300 px-3 py-1.5" />
      </div>

      <div class="grid grid-cols-3 gap-3">
        <div>
          <p class="text-[11px] text-purple-500 mb-1">Previsão de entrega</p>
          <input id="modal-eta" type="date"
                 class="w-full rounded-full border border-purple-300 px-3 py-1.5" />
        </div>
        <div class="col-span-2">
          <p class="text-[11px] text-purple-500 mb-1">Localização atual</p>
          <input id="modal-location"
                 class="w-full rounded-full border border-purple-300 px-3 py-1.5" />
        </div>
      </div>

      <div class="mt-2 border-t border-purple-100 pt-2 flex justify-between items-center">
        <div>
          <p class="text-[11px] text-purple-500">Criado por</p>
          <p class="text-xs text-purple-900">
            ${shipment.createdBy || "-"}
          </p>
        </div>
        <p id="modal-status-message" class="text-[11px] text-purple-500"></p>
      </div>

      <div class="pt-2 flex justify-end gap-2">
        <button id="modal-delete"
          class="px-4 py-1.5 rounded-full bg-red-500 text-white text-[11px] hover:bg-red-400"
          type="button">
          Excluir entrega
        </button>
        <button id="modal-save"
          class="px-5 py-1.5 rounded-full bg-purple-500 text-white text-[11px] hover:bg-purple-400"
          type="submit">
          Salvar alterações
        </button>
      </div>
    </form>
  `);

  // preencher campos
  document.getElementById("modal-orderNumber").value = shipment.orderNumber || "";
  document.getElementById("modal-doc").value =
    shipment.customerDocument || shipment.recipientDocument || "";
  document.getElementById("modal-recipientName").value = shipment.recipientName || "";
  document.getElementById("modal-status").value =
    shipment.status || "PEDIDO CADASTRADO";
  document.getElementById("modal-description").value = shipment.description || "";
  document.getElementById("modal-cep").value = address.cep || "";
  document.getElementById("modal-city").value = address.city || "";
  document.getElementById("modal-state").value = address.state || "";
  document.getElementById("modal-street").value = address.street || "";
  document.getElementById("modal-number").value = address.number || "";
  document.getElementById("modal-district").value = address.district || "";
  document.getElementById("modal-eta").value = isoToDateInput(shipment.eta);
  document.getElementById("modal-location").value =
    shipment.currentLocation || "";

  const form = document.getElementById("modal-edit-form");
  const msgEl = document.getElementById("modal-status-message");
  const deleteBtn = document.getElementById("modal-delete");

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (msgEl) {
      msgEl.textContent = "Salvando alterações...";
      msgEl.classList.remove("text-red-500");
      msgEl.classList.add("text-purple-500");
    }

    try {
      const updatedDoc = normalizeDocument(
        document.getElementById("modal-doc").value.trim()
      );

      const updated = {
        orderNumber: document.getElementById("modal-orderNumber").value.trim(),
        customerDocument: updatedDoc || "",
        recipientName: document.getElementById("modal-recipientName").value.trim(),
        status: document.getElementById("modal-status").value,
        description: document.getElementById("modal-description").value.trim(),
        address: {
          cep: document.getElementById("modal-cep").value.trim(),
          city: document.getElementById("modal-city").value.trim(),
          state: document.getElementById("modal-state").value.trim(),
          street: document.getElementById("modal-street").value.trim(),
          number: document.getElementById("modal-number").value.trim(),
          district: document.getElementById("modal-district").value.trim(),
        },
        eta: (() => {
          const v = document.getElementById("modal-eta").value;
          return v ? new Date(v + "T00:00:00").toISOString() : null;
        })(),
        currentLocation: document
          .getElementById("modal-location")
          .value.trim(),
      };

      await updateShipment(shipment.id, updated);
      if (msgEl) {
        msgEl.textContent = "Alterações salvas com sucesso.";
        msgEl.classList.remove("text-red-500");
        msgEl.classList.add("text-emerald-500");
      }
      await loadShipmentsDefault();
    } catch (err) {
      console.error("Erro ao salvar alterações:", err);
      if (msgEl) {
        msgEl.textContent = "Erro ao salvar. Tente novamente.";
        msgEl.classList.remove("text-purple-500");
        msgEl.classList.add("text-red-500");
      }
    }
  });

  deleteBtn.addEventListener("click", async (e) => {
    e.preventDefault();
    const confirmDelete = window.confirm(
      "Tem certeza que deseja excluir esta entrega?"
    );
    if (!confirmDelete) return;

    if (msgEl) {
      msgEl.textContent = "Excluindo entrega...";
      msgEl.classList.remove("text-red-500");
      msgEl.classList.add("text-purple-500");
    }

    try {
      await deleteShipment(shipment.id);
      if (msgEl) {
        msgEl.textContent = "Entrega excluída com sucesso.";
        msgEl.classList.remove("text-red-500");
        msgEl.classList.add("text-emerald-500");
      }
      closeModal();
      await loadShipmentsDefault();
    } catch (err) {
      console.error("Erro ao excluir entrega:", err);
      if (msgEl) {
        msgEl.textContent = "Erro ao excluir. Tente novamente.";
        msgEl.classList.remove("text-purple-500");
        msgEl.classList.add("text-red-500");
      }
    }
  });
}

// --------- Exportações ---------

function exportToCSV() {
  if (!currentShipments.length) {
    alert("Não há entregas para exportar.");
    return;
  }

  const headers = [
    "NumeroPedido",
    "DocumentoCliente",
    "Destinatario",
    "Status",
    "Cidade",
    "Estado",
    "CriadoPor",
    "UltimaAtualizacao",
  ];

  const lines = [headers.join(";")];

  currentShipments.forEach((s) => {
    const addr = s.address || {};
    const row = [
      s.orderNumber || "",
      s.customerDocument || s.recipientDocument || "",
      s.recipientName || "",
      s.status || "",
      addr.city || "",
      addr.state || "",
      s.createdBy || "",
      s.lastUpdate || "",
    ];
    lines.push(
      row.map((v) => `"${String(v ?? "").replace(/"/g, '""')}"`).join(";")
    );
  });

  const csv = lines.join("\r\n");
  const blob = new Blob([csv], {
    type: "text/csv;charset=utf-8;",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "entregas.csv";
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function exportToPDF() {
  if (!currentShipments.length) {
    alert("Não há entregas para exportar.");
    return;
  }

  const rowsHtml = currentShipments
    .map((s) => {
      const addr = s.address || {};
      return `
        <tr>
          <td>${s.orderNumber || ""}</td>
          <td>${s.customerDocument || s.recipientDocument || ""}</td>
          <td>${s.recipientName || ""}</td>
          <td>${s.status || ""}</td>
          <td>${addr.city || ""}</td>
          <td>${addr.state || ""}</td>
          <td>${s.createdBy || ""}</td>
          <td>${s.lastUpdate || ""}</td>
        </tr>
      `;
    })
    .join("");

  const win = window.open("", "_blank");
  win.document.write(`
    <html>
      <head>
        <title>Relatório de Entregas</title>
        <style>
          body { font-family: system-ui, sans-serif; font-size: 12px; }
          h1 { font-size: 18px; margin-bottom: 10px; }
          table { border-collapse: collapse; width: 100%; }
          th, td { border: 1px solid #ccc; padding: 4px 6px; text-align: left; }
          th { background: #f3e8ff; }
        </style>
      </head>
      <body>
        <h1>Relatório de Entregas</h1>
        <table>
          <thead>
            <tr>
              <th>Nº Pedido</th>
              <th>Documento</th>
              <th>Destinatário</th>
              <th>Status</th>
              <th>Cidade</th>
              <th>UF</th>
              <th>Criado por</th>
              <th>Última atualização</th>
            </tr>
          </thead>
          <tbody>
            ${rowsHtml}
          </tbody>
        </table>
      </body>
    </html>
  `);
  win.document.close();
  win.focus();
  win.print();
}

// --------- Eventos ---------

function attachEvents() {
  if (btnSearch) {
    btnSearch.addEventListener("click", (e) => {
      e.preventDefault();
      handleSearch();
    });
  }
  if (btnShowAll) {
    btnShowAll.addEventListener("click", (e) => {
      e.preventDefault();
      searchDocInput.value = "";
      searchOrderInput.value = "";
      loadShipmentsDefault();
    });
  }
  if (btnApplyFilter) {
    btnApplyFilter.addEventListener("click", (e) => {
      e.preventDefault();
      handleApplyFilter();
    });
  }
  if (btnClearFilter) {
    btnClearFilter.addEventListener("click", (e) => {
      e.preventDefault();
      handleClearFilter();
    });
  }
  if (logoutBtn) {
    logoutBtn.addEventListener("click", async () => {
      await logout();
      window.location.href = "index.html";
    });
  }

  tableBody.addEventListener("click", (ev) => {
    const btn = ev.target.closest("button[data-action='view']");
    if (!btn) return;
    const id = btn.getAttribute("data-id");
    const shipment = currentShipments.find((s) => s.id === id);
    if (!shipment) return;
    openShipmentDetailsModal(shipment);
  });

  if (btnExportCsv) {
    btnExportCsv.addEventListener("click", (e) => {
      e.preventDefault();
      exportToCSV();
    });
  }

  if (btnExportPdf) {
    btnExportPdf.addEventListener("click", (e) => {
      e.preventDefault();
      exportToPDF();
    });
  }
}

requireAuth();
attachEvents();
