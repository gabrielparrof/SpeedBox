import "./config/firebaseConfig.js";
import { auth } from "./config/firebaseConfig.js";
import { onAuthChange, logout } from "./services/authService.js";
import { getCurrentUserProfile, saveCurrentUserProfile } from "./services/profileService.js";

const formProfile = document.getElementById("profile-form");
const formPassword = document.getElementById("password-form");
const emailField = document.getElementById("profile-email");
const logoutBtn = document.getElementById("logout-btn");

const profileMsg = document.getElementById("profile-message");
const passwordMsg = document.getElementById("password-message");

function showMessage(el, msg, isError = false) {
  if (!el) return;
  el.textContent = msg;
  el.classList.remove("hidden");
  el.classList.toggle("text-red-500", isError);
  el.classList.toggle("text-emerald-500", !isError);
}

function clearMessage(el) {
  if (!el) return;
  el.classList.add("hidden");
  el.textContent = "";
}

function fillProfileForm(profile, user) {
  if (emailField && user?.email) emailField.value = user.email;
  if (!profile || !formProfile) return;
  if (formProfile.elements["name"]) formProfile.elements["name"].value = profile.name || "";
  if (formProfile.elements["phone"]) formProfile.elements["phone"].value = profile.phone || "";
}

async function loadProfile(user) {
  try {
    const profile = await getCurrentUserProfile();
    fillProfileForm(profile, user);
  } catch (err) {
    console.error("Erro ao carregar perfil:", err);
  }
}

function attachProfileSubmit() {
  if (!formProfile) return;
  formProfile.addEventListener("submit", async (event) => {
    event.preventDefault();
    clearMessage(profileMsg);
    const data = Object.fromEntries(new FormData(formProfile).entries());
    try {
      await saveCurrentUserProfile({
        name: data.name || "",
        phone: data.phone || ""
      });
      showMessage(profileMsg, "Perfil atualizado com sucesso.");
    } catch (err) {
      console.error(err);
      showMessage(profileMsg, "Erro ao salvar perfil. Tente novamente.", true);
    }
  });
}

function attachPasswordSubmit() {
  if (!formPassword) return;
  formPassword.addEventListener("submit", async (event) => {
    event.preventDefault();
    clearMessage(passwordMsg);
    const formData = new FormData(formPassword);
    const newPass = formData.get("newPassword")?.toString() || "";
    const confirm = formData.get("confirmPassword")?.toString() || "";

    if (!newPass || newPass.length < 6) {
      showMessage(passwordMsg, "A nova senha deve ter ao menos 6 caracteres.", true);
      return;
    }
    if (newPass !== confirm) {
      showMessage(passwordMsg, "As senhas não coincidem.", true);
      return;
    }

    try {
      const user = auth.currentUser;
      if (!user) {
        showMessage(passwordMsg, "Usuário não autenticado.", true);
        return;
      }
      await user.updatePassword(newPass);
      showMessage(passwordMsg, "Senha alterada com sucesso.");
      formPassword.reset();
    } catch (err) {
      console.error(err);
      if (err.code === "auth/requires-recent-login") {
        showMessage(passwordMsg, "Você precisa sair e entrar novamente para alterar a senha.", true);
      } else {
        showMessage(passwordMsg, "Erro ao alterar senha. Tente novamente.", true);
      }
    }
  });
}

function attachLogout() {
  if (!logoutBtn) return;
  logoutBtn.addEventListener("click", async () => {
    await logout();
    window.location.href = "index.html";
  });
}

function requireAuth() {
  onAuthChange(async (user) => {
    if (!user) {
      window.location.href = "index.html";
      return;
    }
    await loadProfile(user);
  });
}

requireAuth();
attachProfileSubmit();
attachPasswordSubmit();
attachLogout();
