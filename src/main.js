import "./scss/main.scss";
import "bootstrap";

import { request } from "./api/client.js";
import { renderHeader, refreshCreditBalance } from "./components/header.js";
import { renderFooter } from "./components/footer.js";
import { getProfile } from "./utils/auth.js";

renderHeader(getProfile());
renderFooter();

refreshCreditBalance().catch((error) => {
  console.error("Could not refresh credits:", error.message);
});

const listingsContainer = document.querySelector("#listings");
const statusFilter = document.querySelector("#listing-status");
const searchInput = document.querySelector("#listing-search");
const categoryFilter = document.querySelector("#listing-category");

const prevPageButton = document.querySelector("#prev-page");
const nextPageButton = document.querySelector("#next-page");
const pageInfo = document.querySelector("#page-info");

let currentPage = 1;
let totalPages = 1;
let allListings = [];
let searchTimeout;
let requestId = 0;

function populateCategories() {
  const selectedCategory = categoryFilter.value;

  const categories = [
    ...new Set([
      ...Array.from(categoryFilter.options, (option) => option.value),
      ...allListings.flatMap((listing) => listing.tags || []),
    ]),
  ]
    .filter(Boolean)
    .sort();

  categoryFilter.replaceChildren(new Option("All categories", ""));

  categories.forEach((category) => {
    categoryFilter.append(new Option(category, category));
  });

  categoryFilter.value = selectedCategory;
}

async function loadListings() {
  const id = ++requestId;

  listingsContainer.textContent = "Loading auctions...";
  prevPageButton.disabled = true;
  nextPageButton.disabled = true;

  const searchQuery = searchInput.value.trim();

  const params = new URLSearchParams({
    limit: "12",
    page: String(currentPage),
    _bids: "true",
    sort: "created",
    sortOrder: "desc",
  });

  if (statusFilter.value === "active") {
    params.set("_active", "true");
  }

  if (statusFilter.value === "ended") {
    params.set("_active", "false");
  }

  if (categoryFilter.value) {
    params.set("_tag", categoryFilter.value);
  }

  let endpoint = "/auction/listings";

  if (searchQuery) {
    endpoint += "/search";
    params.set("q", searchQuery);
  }

  try {
    const { data, meta } = await request(`${endpoint}?${params}`);

    if (id !== requestId) {
      return;
    }

    totalPages = Math.max(1, meta.pageCount);
    allListings = data;

    populateCategories();
    filterListings();
    updatePagination();
  } catch (error) {
    if (id !== requestId) {
      return;
    }

    console.error(error);
    listingsContainer.textContent = "Could not load auctions.";
    pageInfo.textContent = "Unavailable";
  }
}

function renderListings(listings) {
  listingsContainer.replaceChildren();

  if (listings.length === 0) {
    listingsContainer.textContent = "No auctions found.";
    return;
  }

  listings.forEach((listing) => {
    const column = document.createElement("div");
    column.className = "col-12 col-sm-6 col-lg-4";

    const card = document.createElement("article");
    card.className = "card h-100";

    const cardBody = document.createElement("div");
    cardBody.className = "card-body d-flex flex-column";

    const title = document.createElement("h2");
    title.className = "h5 card-title";
    title.textContent = listing.title;

    const isActive = new Date(listing.endsAt) > new Date();

    const status = document.createElement("span");
    status.className = isActive
      ? "badge text-bg-success position-absolute top-0 end-0 m-2"
      : "badge text-bg-secondary position-absolute top-0 end-0 m-2";

    status.textContent = isActive ? "Active" : "Ended";

    const highestBid = Math.max(0, ...(listing.bids || []).map((bid) => bid.amount));

    const bidText = document.createElement("p");
    bidText.className = "card-text mb-1";
    bidText.textContent = `Current bid: ${highestBid} credits`;

    const endDate = new Date(listing.endsAt);

    const endText = document.createElement("p");
    endText.className = "card-text small text-body-secondary";
    endText.textContent = `Ends: ${endDate.toLocaleString("en-GB")}`;

    const link = document.createElement("a");
    link.className = "btn btn-primary w-100 mt-auto";
    link.href = `/listing.html?id=${listing.id}`;
    link.textContent = "View auction";

    const imageContainer = document.createElement("div");
    imageContainer.className = "bg-body-secondary position-relative rounded-top overflow-hidden";
    imageContainer.style.height = "200px";

    if (listing.media?.[0]?.url) {
      const image = document.createElement("img");
      image.className = "card-img-top object-fit-cover";
      image.style.height = "200px";
      image.alt = listing.media[0].alt || listing.title;

      image.addEventListener("error", () => {
        image.remove();
      });

      image.src = listing.media[0].url;

      imageContainer.append(image);
    }

    imageContainer.append(status);
    cardBody.append(title, bidText, endText, link);
    card.append(imageContainer, cardBody);
    column.append(card);
    listingsContainer.append(column);
  });
}

function filterListings() {
  const selectedStatus = statusFilter.value;
  const selectedCategory = categoryFilter.value;

  const filteredListings = allListings.filter((listing) => {
    const isActive = new Date(listing.endsAt) > new Date();

    const matchesStatus =
      selectedStatus === "" ||
      (selectedStatus === "active" && isActive) ||
      (selectedStatus === "ended" && !isActive);

    const matchesCategory =
      selectedCategory === "" || (listing.tags || []).includes(selectedCategory);

    return matchesStatus && matchesCategory;
  });

  renderListings(filteredListings);
}

function updatePagination() {
  pageInfo.textContent = `Page ${currentPage} of ${totalPages}`;

  prevPageButton.disabled = currentPage <= 1;
  nextPageButton.disabled = currentPage >= totalPages;
}

function refreshListings() {
  clearTimeout(searchTimeout);
  loadListings();
}

searchInput.addEventListener("input", () => {
  clearTimeout(searchTimeout);

  currentPage = 1;
  requestId++;

  prevPageButton.disabled = true;
  nextPageButton.disabled = true;

  searchTimeout = setTimeout(refreshListings, 400);
});

statusFilter.addEventListener("change", () => {
  currentPage = 1;
  refreshListings();
});

categoryFilter.addEventListener("change", () => {
  currentPage = 1;
  refreshListings();
});

prevPageButton.addEventListener("click", () => {
  if (currentPage > 1) {
    currentPage--;
    refreshListings();
    window.scrollTo(0, 0);
  }
});

nextPageButton.addEventListener("click", () => {
  if (currentPage < totalPages) {
    currentPage++;
    refreshListings();
    window.scrollTo(0, 0);
  }
});

refreshListings();
