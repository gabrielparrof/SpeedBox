import "./config/firebaseConfig.js";
import { auth } from "./config/firebaseConfig.js";
import { getMenuMetrics } from "./services/metricsService.js";
import { createMetricCard } from "./ui/components.js";
import { getCurrentUserProfile } from "./services/profileService.js";
import { createNewUserWithProfile } from "./services/userAdminService.js";

const root = document.getElementById("menu-metrics-root");
const welcomeEl = document.getElementById("welcome-text");
const adminCard = document.getElementById("admin-new-user-card");

const modal = document.getElementById("new-user-modal");
const modalForm = document.getElementById("new-user-form");
const modalClose = document.getElementById("new-user-close");
const modalCancel = document.getElementById("new-user-cancel");
const modalMsg = document.getElementById("new-user-message");

async function loadMenuMetrics() {
  if (!root) return;
  try {
    const metrics = await getMenuMetrics();
    root.innerHTML = "";
    root.innerHTML += createMetricCard("Entregas cadastradas", metrics.totalShipments || 0);
    root.innerHTML += createMetricCard("Em andamento", metrics.inTransit || 0);
    root.innerHTML += createMetricCard("Entregues", metrics.delivered || 0);
    root.innerHTML += createMetricCard("Clientes cadastrados", metrics.totalCustomers || 0);
  } catch (err) {
    console.error("Erro ao carregar métricas do menu:", err);
    root.innerHTML = `
      <p class="text-[11px] text-purple-100">
        Não foi possível carregar o resumo das métricas.
      </p>
    `;
  }
}

function setWelcomeText(txt) {
  if (!welcomeEl) return;
  welcomeEl.textContent = txt;
}

function initWelcomeAndAdmin() {
  auth.onAuthStateChanged(async (user) => {
    if (!user) {
      setWelcomeText("Bem-vindo");
      if (adminCard) adminCard.classList.add("hidden");
      return;
    }

    let display = user.email || "";

    try {
      const profile = await getCurrentUserProfile().catch(() => null);
      if (profile?.name) {
        display = profile.name;
      }
    } catch (err) {
      console.error("Erro ao carregar perfil:", err);
    }

    setWelcomeText(`Bem-vindo, ${display.toUpperCase()}`);

    // mostrar card "Novo Usuário" apenas para admin
    if (adminCard) {
      if (user.email === "admin@speedbox.com") {
        adminCard.classList.remove("hidden");
      } else {
        adminCard.classList.add("hidden");
      }
    }
  });
}

// ---------- Modal Novo Usuário ----------

function openNewUserModal() {
  if (!modal) return;
  modal.classList.remove("hidden");
  modal.classList.add("flex");
  if (modalMsg) {
    modalMsg.textContent = "";
    modalMsg.className = "text-[11px] mt-1 text-purple-500";
  }
  if (modalForm) modalForm.reset();
}

function closeNewUserModal() {
  if (!modal) return;
  modal.classList.add("hidden");
  modal.classList.remove("flex");
}

function initNewUserModal() {
  if (adminCard) {
    adminCard.addEventListener("click", (e) => {
      e.preventDefault();
      openNewUserModal();
    });
  }

  if (modalClose) {
    modalClose.addEventListener("click", (e) => {
      e.preventDefault();
      closeNewUserModal();
    });
  }

  if (modalCancel) {
    modalCancel.addEventListener("click", (e) => {
      e.preventDefault();
      closeNewUserModal();
    });
  }

  if (modal) {
    modal.addEventListener("click", (e) => {
      if (e.target === modal) {
        closeNewUserModal();
      }
    });
  }

  if (modalForm) {
    modalForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (!modalMsg) return;

      const data = Object.fromEntries(new FormData(modalForm).entries());
      const email = (data.email || "").trim();
      const password = (data.password || "").trim();
      const confirm = (data.passwordConfirm || "").trim();
      const name = (data.name || "").trim();
      const phone = (data.phone || "").trim();

      if (!email || !password || !confirm || !name) {
        modalMsg.textContent = "Preencha todos os campos obrigatórios.";
        modalMsg.className = "text-[11px] mt-1 text-red-500";
        return;
      }

      if (password.length < 6) {
        modalMsg.textContent = "A senha deve ter no mínimo 6 caracteres.";
        modalMsg.className = "text-[11px] mt-1 text-red-500";
        return;
      }

      if (password !== confirm) {
        modalMsg.textContent = "As senhas não conferem.";
        modalMsg.className = "text-[11px] mt-1 text-red-500";
        return;
      }

      try {
        modalMsg.textContent = "Criando usuário...";
        modalMsg.className = "text-[11px] mt-1 text-purple-500";

        await createNewUserWithProfile({ email, password, name, phone });

        modalMsg.textContent = "Usuário criado com sucesso.";
        modalMsg.className = "text-[11px] mt-1 text-emerald-500";
        modalForm.reset();
      } catch (err) {
        console.error("Erro ao criar usuário:", err);
        modalMsg.textContent = "Erro ao criar usuário. Verifique se o e-mail já não está em uso.";
        modalMsg.className = "text-[11px] mt-1 text-red-500";
      }
    });
  }
}

initWelcomeAndAdmin();
initNewUserModal();
loadMenuMetrics();
