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

const params = new URLSearchParams(window.location.search);
const listingId = params.get("id");

let isOwner = false;

function showError(text) {
  message.className = "alert alert-danger";
  message.textContent = text;
}

async function loadListing() {
  message.textContent = "Loading auction...";

  if (!listingId) {
    showError("Auction not found.");
    return;
  }

  try {
    const { data } = await request(
      `/auction/listings/${encodeURIComponent(listingId)}?_seller=true`,
    );

    const profile = getProfile();

    if (data.seller?.name !== profile.name) {
      showError("You can only edit your own auctions.");
      return;
    }

    isOwner = true;

    form.elements.title.value = data.title;
    form.elements.description.value = data.description || "";
    form.elements.tags.value = (data.tags || []).join(", ");

    mediaFields.replaceChildren();

    if (data.media?.length) {
      data.media.forEach((media) => {
        addImageField(mediaFields, media);
      });
    } else {
      addImageField(mediaFields);
    }

    message.textContent = "";
    submitButton.disabled = false;
  } catch (error) {
    showError(error.message);
  }
}

async function updateListing(event) {
  event.preventDefault();

  if (submitButton.disabled || !requireAuth() || !isOwner) {
    return;
  }

  message.className = "mb-3";
  message.textContent = "";

  try {
    const updates = getListingFormData(form);

    submitButton.disabled = true;
    submitButton.textContent = "Saving...";

    await request(
      `/auction/listings/${encodeURIComponent(listingId)}`,
      "PUT",
      updates,
      getAccessToken(),
    );

    message.className = "alert alert-success";
    message.textContent = "Auction updated successfully.";

    window.location.href = `/listing.html?id=${encodeURIComponent(listingId)}`;
  } catch (error) {
    showError(error.message);

    submitButton.disabled = false;
    submitButton.textContent = "Save changes";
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

  form.addEventListener("submit", updateListing);

  loadListing();
}
