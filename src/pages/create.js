import "../scss/main.scss";
import "bootstrap";

import { request } from "../api/client.js";
import { renderHeader, refreshCreditBalance } from "../components/header.js";
import { renderFooter } from "../components/footer.js";
import { getProfile, getAccessToken, requireAuth } from "../utils/auth.js";
import { addImageField, getListingFormData } from "../utils/listingForm.js";

const form = document.querySelector("#create-listing-form");
const message = document.querySelector("#create-message");
const submitButton = form.querySelector('button[type="submit"]');

const mediaFields = document.querySelector("#media-fields");
const addImageButton = document.querySelector("#add-image");

function showError(text) {
  message.className = "alert alert-danger";
  message.textContent = text;
}

async function createListing(event) {
  event.preventDefault();

  if (submitButton.disabled || !requireAuth()) {
    return;
  }

  message.className = "mb-3";
  message.textContent = "";

  try {
    const listing = getListingFormData(form);
    const deadline = new Date(form.elements.deadline.value);

    if (Number.isNaN(deadline.getTime()) || deadline <= new Date()) {
      throw new Error("The deadline must be in the future.");
    }

    listing.endsAt = deadline.toISOString();

    submitButton.disabled = true;
    submitButton.textContent = "Creating auction...";

    const { data } = await request("/auction/listings", "POST", listing, getAccessToken());

    window.location.href = `/listing.html?id=${encodeURIComponent(data.id)}`;
  } catch (error) {
    showError(error.message);

    submitButton.disabled = false;
    submitButton.textContent = "Create auction";
  }
}

if (requireAuth()) {
  renderHeader(getProfile());
  renderFooter();

  refreshCreditBalance().catch((error) => {
    console.error(error);
  });

  addImageButton.addEventListener("click", () => {
    addImageField(mediaFields);
  });

  form.addEventListener("submit", createListing);
}
