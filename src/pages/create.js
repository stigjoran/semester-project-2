import "../scss/main.scss";
import "bootstrap";

import { request } from "../api/client.js";
import { renderHeader, refreshCreditBalance } from "../components/header.js";
import { renderFooter } from "../components/footer.js";
import { getProfile, getAccessToken, requireAuth } from "../utils/auth.js";

const form = document.querySelector("#create-listing-form");
const message = document.querySelector("#create-message");
const submitButton = form.querySelector('button[type="submit"]');

const mediaFields = document.querySelector("#media-fields");
const addImageButton = document.querySelector("#add-image");

let imageCount = 1;

function addImageField() {
  imageCount++;

  const group = document.createElement("div");
  group.className = "media-group border rounded p-3 mb-3";

  group.innerHTML = `
    <label for="image-url-${imageCount}" class="form-label">
      Image URL
    </label>

    <input
      id="image-url-${imageCount}"
      type="url"
      class="form-control image-url mb-3"
      placeholder="https://example.com/image.jpg"
    />

    <label for="image-alt-${imageCount}" class="form-label">
      Alternative text
    </label>

    <input
      id="image-alt-${imageCount}"
      type="text"
      class="form-control image-alt mb-3"
      placeholder="Describe the image"
    />

    <button type="button" class="btn btn-outline-danger btn-sm">
      Remove image
    </button>
  `;

  const removeButton = group.querySelector("button");

  removeButton.addEventListener("click", () => {
    group.remove();
  });

  mediaFields.append(group);
}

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

  const formData = new FormData(form);

  const title = formData.get("title").trim();
  const description = formData.get("description").trim();
  const deadline = new Date(formData.get("deadline"));

  if (!title) {
    showError("Please enter a title.");
    return;
  }

  if (Number.isNaN(deadline.getTime()) || deadline <= new Date()) {
    showError("The deadline must be in the future.");
    return;
  }

  const tags = formData
    .get("tags")
    .split(",")
    .map((tag) => tag.trim().toLowerCase())
    .filter(Boolean);

  const media = Array.from(document.querySelectorAll(".media-group"))
    .map((group) => ({
      url: group.querySelector(".image-url").value.trim(),
      alt: group.querySelector(".image-alt").value.trim(),
    }))
    .filter((image) => image.url);

  if (media.some((image) => !/^https?:\/\//i.test(image.url))) {
    showError("Please use valid HTTP or HTTPS image URLs.");
    return;
  }

  const listing = {
    title,
    description,
    endsAt: deadline.toISOString(),
    tags,
    media,
  };

  submitButton.disabled = true;
  submitButton.textContent = "Creating auction...";

  try {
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

  addImageButton.addEventListener("click", addImageField);
  form.addEventListener("submit", createListing);
}
