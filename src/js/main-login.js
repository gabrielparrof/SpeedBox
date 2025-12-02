import "../js/config/firebaseConfig.js";
import { login, onAuthChange, logout } from "./services/authService.js";
import { auth } from "./config/firebaseConfig.js";

//FORÇAR logout automaticamente
auth.signOut().catch(() => {});

const form = document.getElementById("login-form");
const btnLabel = document.getElementById("btn-label");
const btnSpinner = document.getElementById("btn-spinner");
const errorEl = document.getElementById("form-error");

function setLoading(isLoading) {
  if (!btnSpinner || !btnLabel) return;
  btnSpinner.classList.toggle("hidden", !isLoading);
  btnLabel.textContent = isLoading ? "Entrando..." : "Acessar Painel";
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

if (form) {
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    clearError();

    const email = form.email.value.trim();
    const password = form.password.value.trim();

    if (!email || !password) {
      showError("Informe e-mail e senha.");
      return;
    }

    try {
      setLoading(true);
      await login(email, password);
      window.location.href = "menu.html";
    } catch (err) {
      console.error(err);
      showError("Não foi possível entrar. Verifique os dados.");
    } finally {
      setLoading(false);
    }
  });
}
