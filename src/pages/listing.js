import "../scss/main.scss";
import "bootstrap";

import { request } from "../api/client.js";
import { renderHeader, refreshCreditBalance } from "../components/header.js";
import { renderFooter } from "../components/footer.js";
import { getProfile, getAccessToken } from "../utils/auth.js";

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

    const deleteButton = document.createElement("button");

    deleteButton.type = "button";
    deleteButton.className = "btn btn-outline-danger w-100 mt-2";
    deleteButton.textContent = "Delete auction";

    information.append(deleteButton);
    const deleteMessage = document.createElement("div");
    deleteMessage.setAttribute("role", "status");
    information.append(deleteMessage);

    deleteButton.addEventListener("click", async () => {
      const currentProfile = getProfile();
      const token = getAccessToken();

      if (!token || currentProfile?.name !== listing.seller?.name) {
        deleteMessage.className = "alert alert-danger mt-3";
        deleteMessage.textContent = "You can only delete your own auctions.";
        return;
      }

      if (deleteButton.disabled) return;

      const confirmed = window.confirm(
        "Are you sure you want to delete this auction? This cannot be undone.",
      );

      if (!confirmed) return;

      deleteButton.disabled = true;
      deleteButton.textContent = "Deleting...";
      deleteMessage.textContent = "";

      try {
        await request(`/auction/listings/${encodeURIComponent(listing.id)}`, "DELETE", null, token);

        window.location.href = "/";
      } catch (error) {
        deleteMessage.className = "alert alert-danger mt-3";
        deleteMessage.textContent = error.message;

        deleteButton.disabled = false;
        deleteButton.textContent = "Delete auction";
      }
    });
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
  if (isActive && profile && getAccessToken() && !isOwner) {
    renderBidForm(listing, highestBid, information);
  }
  row.append(gallery, information);
  listingDetails.append(row);
}
function renderBidForm(listing, highestBid, information) {
  const form = document.createElement("form");
  form.className = "border rounded p-3 mt-4";

  form.innerHTML = `
    <h2 class="h5 fw-bold">Place a bid</h2>

    <label for="bid-amount" class="form-label">
      Your bid (credits)
    </label>

    <input
      id="bid-amount"
      type="number"
      class="form-control"
      min="${highestBid + 1}"
      step="1"
      required
    />

    <p class="form-text">
      Minimum bid: ${highestBid + 1} credits
    </p>

    <div id="bid-message" role="status"></div>

    <button type="submit" class="btn btn-primary w-100 mt-2">
      Place bid
    </button>
  `;

  const input = form.querySelector("#bid-amount");
  const message = form.querySelector("#bid-message");
  const button = form.querySelector('button[type="submit"]');

  function showError(text) {
    message.className = "alert alert-danger mt-3";
    message.textContent = text;
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (button.disabled) return;

    const profile = getProfile();
    const token = getAccessToken();
    const amount = Number(input.value);

    if (!profile || !token) {
      showError("Please log in to place a bid.");
      return;
    }

    if (profile.name === listing.seller?.name) {
      showError("You cannot bid on your own auction.");
      return;
    }

    if (new Date(listing.endsAt) <= new Date()) {
      showError("This auction has ended.");
      return;
    }

    if (!Number.isInteger(amount) || amount <= highestBid) {
      showError("Your bid must be higher than the current bid.");
      return;
    }

    button.disabled = true;
    button.textContent = "Placing bid...";
    message.textContent = "";
    message.className = "";

    try {
      const { data: currentProfile } = await request(
        `/auction/profiles/${encodeURIComponent(profile.name)}`,
        "GET",
        null,
        token,
      );

      if (amount > currentProfile.credits) {
        throw new Error("You do not have enough credits.");
      }

      await request(
        `/auction/listings/${encodeURIComponent(listing.id)}/bids`,
        "POST",
        { amount },
        token,
      );
    } catch (error) {
      showError(error.message);
      button.disabled = false;
      button.textContent = "Place bid";
      return;
    }

    await loadListing();

    const success = document.createElement("div");
    success.className = "alert alert-success mt-3";
    success.setAttribute("role", "status");
    success.textContent = "Your bid was placed successfully.";

    listingDetails.prepend(success);

    refreshCreditBalance().catch((error) => {
      console.error("Could not refresh credits:", error.message);
    });
  });

  information.append(form);
}

loadListing();
