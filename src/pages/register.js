import "../scss/main.scss";
import "bootstrap";

import { renderHeader } from "../components/header.js";
import { renderFooter } from "../components/footer.js";
import { request } from "../api/client.js";

renderHeader();
renderFooter();
const form = document.querySelector("#register-form");
const message = document.querySelector("#register-message");
const submitButton = form.querySelector('button[type="submit"]');

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const formData = new FormData(form);

  const user = {
    name: formData.get("name").trim(),
    email: formData.get("email").trim(),
    password: formData.get("password"),
  };
  submitButton.disabled = true;
  submitButton.textContent = "Registering...";
  message.textContent = "";
  message.className = "mb-3";
  try {
    await request("/auth/register", "POST", user);

    message.className = "alert alert-success";
    message.textContent = "Account created successfully! You can now log in.";

    form.reset();
  } catch (error) {
    message.className = "alert alert-danger";
    message.textContent = error.message;
  } finally {
    submitButton.disabled = false;
    submitButton.textContent = "Register";
  }
});
