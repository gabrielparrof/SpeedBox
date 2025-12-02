const modalRoot = document.getElementById("modal-root") || createModalRoot();

function createModalRoot() {
  const div = document.createElement("div");
  div.id = "modal-root";
  document.body.appendChild(div);
  return div;
}

export function openModal(contentHtml) {
  modalRoot.innerHTML = `
    <div class="fixed inset-0 z-40 flex items-center justify-center bg-black/40">
      <div class="bg-white rounded-2xl max-w-lg w-full mx-4 shadow-xl border border-purple-100">
        <div class="px-5 py-4 border-b border-purple-100 flex justify-between items-center">
          <p class="text-xs font-semibold text-purple-900">Detalhes da entrega</p>
          <button id="modal-close" class="text-xs text-purple-500 hover:text-purple-800">Fechar</button>
        </div>
        <div class="p-5 text-xs text-purple-900 space-y-2">
          ${contentHtml}
        </div>
      </div>
    </div>
  `;

  modalRoot
    .querySelector("#modal-close")
    .addEventListener("click", closeModal);
  modalRoot
    .querySelector(".fixed")
    .addEventListener("click", (event) => {
      if (event.target.classList.contains("fixed")) {
        closeModal();
      }
    });
}

export function closeModal() {
  modalRoot.innerHTML = "";
}
