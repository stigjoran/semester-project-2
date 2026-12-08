import "../scss/main.scss";
import "bootstrap";

import { request } from "../api/client.js";
import { renderHeader, refreshCreditBalance } from "../components/header.js";
import { renderFooter } from "../components/footer.js";
import { getProfile } from "../utils/auth.js";

renderHeader(getProfile());
renderFooter();

refreshCreditBalance().catch((error) => {
  console.error("Could not refresh credits:", error.message);
});

const listingDetails = document.querySelector("#listing-details");

const params = new URLSearchParams(window.location.search);
const listingId = params.get("id");

async function loadListing() {
  if (!listingId) {
    listingDetails.textContent = "Auction not found.";
    return;
  }

  try {
    const { data } = await request(
      `/auction/listings/${encodeURIComponent(listingId)}?_seller=true&_bids=true`,
    );

    renderListing(data);
  } catch (error) {
    if (error.status === 404) {
      listingDetails.textContent = "Auction not found.";
    } else {
      listingDetails.textContent = "Could not load auction.";
    }

    console.error(error);
  }
}

function renderListing(listing) {
  listingDetails.replaceChildren();

  const title = document.createElement("h1");
  title.className = "h2 fw-bold mb-3";
  title.textContent = listing.title;

  const description = document.createElement("p");
  description.textContent = listing.description || "No description available.";

  const seller = document.createElement("p");
  seller.textContent = `Seller: ${listing.seller?.name || "Unknown"}`;

  const deadline = document.createElement("p");
  deadline.textContent = `Ends: ${new Date(listing.endsAt).toLocaleString("en-GB")}`;

  const isActive = new Date(listing.endsAt) > new Date();

  const status = document.createElement("span");
  status.className = isActive ? "badge text-bg-success mb-3" : "badge text-bg-secondary mb-3";

  status.textContent = isActive ? "Active" : "Ended";

  const row = document.createElement("div");
  row.className = "row g-4";

  const gallery = document.createElement("div");
  gallery.className = "col-12 col-md-6";

  const information = document.createElement("div");
  information.className = "col-12 col-md-6";

  const mainImage = document.createElement("div");
  mainImage.className = "ratio ratio-4x3 bg-body-secondary rounded overflow-hidden";

  if (listing.media?.length) {
    const image = document.createElement("img");
    image.src = listing.media[0].url;
    image.alt = listing.media[0].alt || listing.title;
    image.className = "object-fit-cover";

    image.addEventListener("error", () => {
      image.remove();
    });

    mainImage.append(image);
  }

  gallery.append(mainImage);
  if (listing.media?.length > 1) {
    const thumbnails = document.createElement("div");
    thumbnails.className = "d-flex flex-wrap gap-2 mt-3";

    listing.media.forEach((media, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "btn btn-outline-secondary p-1";
      button.setAttribute("aria-label", `Show image ${index + 1}`);

      const thumbnail = document.createElement("img");
      thumbnail.src = media.url;
      thumbnail.alt = media.alt || listing.title;
      thumbnail.className = "object-fit-cover rounded";
      thumbnail.style.width = "70px";
      thumbnail.style.height = "70px";

      thumbnail.addEventListener("error", () => {
        button.remove();
      });

      button.addEventListener("click", () => {
        const image = document.createElement("img");
        image.src = media.url;
        image.alt = media.alt || listing.title;
        image.className = "object-fit-cover";

        image.addEventListener("error", () => {
          image.remove();
        });

        mainImage.replaceChildren(image);
      });

      button.append(thumbnail);
      thumbnails.append(button);
    });

    gallery.append(thumbnails);
  }
  information.append(title, status, description, seller, deadline);
  const bids = listing.bids || [];
  const highestBid = Math.max(0, ...bids.map((bid) => bid.amount));

  const bidAmount = document.createElement("p");
  bidAmount.className = "fs-4 fw-bold text-primary";
  bidAmount.textContent = `Current bid: ${highestBid} credits`;

  const bidHistoryTitle = document.createElement("h2");
  bidHistoryTitle.className = "h5 mt-4";
  bidHistoryTitle.textContent = `Bid history (${bids.length})`;

  const bidHistory = document.createElement("ul");
  bidHistory.className = "list-group";

  if (bids.length === 0) {
    const item = document.createElement("li");
    item.className = "list-group-item text-body-secondary";
    item.textContent = "No bids yet.";
    bidHistory.append(item);
  } else {
    const sortedBids = [...bids].sort((a, b) => b.amount - a.amount);

    sortedBids.forEach((bid) => {
      const item = document.createElement("li");
      item.className = "list-group-item";
      item.textContent = `${bid.bidder?.name || "Unknown"} – ${bid.amount} credits`;

      bidHistory.append(item);
    });
  }

  information.append(bidAmount, bidHistoryTitle, bidHistory);
  const profile = getProfile();

  const isOwner = profile && profile.name === listing.seller?.name;

  if (isOwner) {
    const editLink = document.createElement("a");

    editLink.href = `/edit-listing.html?id=${encodeURIComponent(listing.id)}`;
    editLink.className = "btn btn-outline-primary w-100 mt-3";
    editLink.textContent = "Edit auction";

    information.append(editLink);
  }
  if (isActive && !getProfile()) {
    const loginLink = document.createElement("a");
    loginLink.href = "/login.html";
    loginLink.className = "btn btn-primary w-100 mt-3";
    loginLink.textContent = "Log in to bid";

    information.append(loginLink);
  }

  if (!isActive) {
    const endedMessage = document.createElement("p");
    endedMessage.className = "alert alert-secondary mt-3";
    endedMessage.textContent = "This auction has ended.";

    information.append(endedMessage);
  }

  row.append(gallery, information);
  listingDetails.append(row);
}

loadListing();
