import { formatDateTime } from "../utils/formatters.js";

export function createShipmentCard(shipment) {
  return `
    <div class="bg-white rounded-xl border border-purple-100 p-4 text-xs text-purple-900 space-y-2">
      <div class="flex justify-between gap-4">
        <div>
          <p class="font-semibold text-sm">Pedido ${shipment.orderNumber || "-"}</p>
          <p class="text-[11px] text-purple-500">
            Documento: ${shipment.customerDocument || "-"}
          </p>
        </div>
        <div class="text-right">
          <span class="inline-flex items-center px-3 py-1 rounded-full bg-purple-100 text-[11px] font-semibold text-purple-700">
            ${shipment.status || "SEM STATUS"}
          </span>
          <p class="text-[11px] text-purple-400 mt-1">
            Atualizado em ${formatDateTime(shipment.lastUpdate)}
          </p>
        </div>
      </div>
      <p class="text-[11px] text-purple-700">${shipment.description || ""}</p>
      <p class="text-[11px] text-purple-500">
        Local atual: <span class="font-medium text-purple-800">${shipment.currentLocation || "-"}</span>
      </p>
    </div>
  `;
}

export function createShipmentRow(shipment) {
  return `
    <tr class="hover:bg-purple-50/60">
      <td class="px-3 py-2">${shipment.orderNumber || "-"}</td>
      <td class="px-3 py-2">${shipment.customerDocument || "-"}</td>
      <td class="px-3 py-2 truncate max-w-[180px]">${shipment.description || "-"}</td>
      <td class="px-3 py-2">${shipment.status || "-"}</td>
      <td class="px-3 py-2">${shipment.currentLocation || "-"}</td>
      <td class="px-3 py-2">${formatDateTime(shipment.eta)}</td>
      <td class="px-3 py-2 text-right">
        <button
          data-action="view"
          data-id="${shipment.id}"
          class="text-[11px] px-3 py-1 rounded-full border border-purple-300 text-purple-700 hover:bg-purple-50"
        >
          Detalhes
        </button>
      </td>
    </tr>
  `;
}

export function createMetricCard(label, value, helper = "") {
  return `
    <div class="bg-white rounded-2xl border border-purple-100 p-4 text-xs shadow-sm">
      <p class="text-[11px] text-purple-500 mb-1">${label}</p>
      <p class="text-xl font-semibold text-purple-900">${value}</p>
      ${helper ? `<p class="text-[11px] text-purple-400 mt-1">${helper}</p>` : ""}
    </div>
  `;
}
