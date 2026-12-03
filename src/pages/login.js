import "../scss/main.scss";
import "bootstrap";

import { renderHeader } from "../components/header.js";
import { renderFooter } from "../components/footer.js";
import { request } from "../api/client.js";
import { saveSession } from "../utils/auth.js";

renderHeader();
renderFooter();

const form = document.querySelector("#login-form");
const message = document.querySelector("#login-message");
const submitButton = form.querySelector('button[type="submit"]');

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const formData = new FormData(form);

  const credentials = {
    email: formData.get("email").trim(),
    password: formData.get("password"),
  };

  submitButton.disabled = true;
  submitButton.textContent = "Logging in...";
  message.textContent = "";
  message.className = "mb-3";

  try {
    const { data } = await request("/auth/login", "POST", credentials);

    saveSession(data);

    window.location.href = "/";
  } catch (error) {
    message.className = "alert alert-danger";
    message.textContent = error.message;
  } finally {
    submitButton.disabled = false;
    submitButton.textContent = "Log in";
  }
});
