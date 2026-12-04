import "../scss/main.scss";
import "bootstrap";

import { request } from "../api/client.js";
import { renderHeader, updateCreditBalance } from "../components/header.js";
import { renderFooter } from "../components/footer.js";
import { getProfile, getAccessToken, requireAuth } from "../utils/auth.js";

const form = document.querySelector("#edit-profile-form");
const message = document.querySelector("#profile-message");
const submitButton = form.querySelector('button[type="submit"]');

const bioInput = document.querySelector("#bio");
const avatarInput = document.querySelector("#avatar");
const bannerInput = document.querySelector("#banner");

async function loadProfile() {
  message.textContent = "Loading profile...";

  const profile = getProfile();
  const token = getAccessToken();

  try {
    const { data } = await request(
      `/auction/profiles/${encodeURIComponent(profile.name)}`,
      "GET",
      null,
      token,
    );

    bioInput.value = data.bio || "";
    avatarInput.value = data.avatar?.url || "";
    bannerInput.value = data.banner?.url || "";

    const avatarPreview = document.querySelector("#avatar-preview");
    const bannerPreview = document.querySelector("#banner-preview");

    function updatePreview(input, preview) {
      const url = input.value.trim();

      preview.classList.add("d-none");

      if (!url || !input.checkValidity()) {
        preview.removeAttribute("src");
        return;
      }

      preview.onload = () => {
        preview.classList.remove("d-none");
      };

      preview.onerror = () => {
        preview.classList.add("d-none");
      };

      preview.src = url;
    }

    avatarInput.addEventListener("input", () => {
      updatePreview(avatarInput, avatarPreview);
    });

    bannerInput.addEventListener("input", () => {
      updatePreview(bannerInput, bannerPreview);
      updatePreview(avatarInput, avatarPreview);
      updatePreview(bannerInput, bannerPreview);
    });

    updateCreditBalance(data.credits);

    message.textContent = "";
    submitButton.disabled = false;
  } catch (error) {
    message.className = "alert alert-danger";
    message.textContent = error.message;
  }
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  if (submitButton.disabled) return;

  const profile = getProfile();
  const token = getAccessToken();

  const updates = {
    bio: bioInput.value.trim(),
  };

  if (avatarInput.value.trim()) {
    updates.avatar = {
      url: avatarInput.value.trim(),
      alt: "Profile avatar",
    };
  }

  if (bannerInput.value.trim()) {
    updates.banner = {
      url: bannerInput.value.trim(),
      alt: "Profile banner",
    };
  }

  submitButton.disabled = true;
  submitButton.textContent = "Saving...";
  message.textContent = "";
  message.className = "mb-3";

  try {
    const { data } = await request(
      `/auction/profiles/${encodeURIComponent(profile.name)}`,
      "PUT",
      updates,
      token,
    );

    localStorage.setItem("profile", JSON.stringify({ ...profile, ...data }));

    message.className = "alert alert-success";
    message.textContent = "Profile updated successfully.";

    updateCreditBalance(data.credits);
  } catch (error) {
    message.className = "alert alert-danger";
    message.textContent = error.message;
  } finally {
    submitButton.disabled = false;
    submitButton.textContent = "Save changes";
  }
});

if (requireAuth()) {
  renderHeader(getProfile());
  renderFooter();
  loadProfile();
}
