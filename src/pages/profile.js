import "../scss/main.scss";
import "bootstrap";

import { request } from "../api/client.js";
import { renderHeader, updateCreditBalance } from "../components/header.js";
import { renderFooter } from "../components/footer.js";
import { getProfile, getAccessToken, requireAuth } from "../utils/auth.js";

const profileDetails = document.querySelector("#profile-details");
const myListings = document.querySelector("#my-listings");
const myBids = document.querySelector("#my-bids");

async function loadProfile() {
  const profile = getProfile();
  const token = getAccessToken();

  try {
    const { data } = await request(
      `/auction/profiles/${encodeURIComponent(profile.name)}`,
      "GET",
      null,
      token,
    );

    renderProfile(data);
    updateCreditBalance(data.credits);
  } catch (error) {
    profileDetails.textContent = "Could not load profile.";
    console.error(error);
  }
}
function renderProfile(profile) {
  profileDetails.replaceChildren();

  const card = document.createElement("div");
  card.className = "card overflow-hidden";

  const banner = document.createElement("img");
  banner.className = "w-100 object-fit-cover";
  banner.style.height = "200px";
  banner.src = profile.banner?.url || "";
  banner.alt = profile.banner?.alt || "";

  const body = document.createElement("div");
  body.className = "card-body";

  const avatar = document.createElement("img");
  avatar.className = "rounded-circle object-fit-cover mb-3";
  avatar.style.width = "100px";
  avatar.style.height = "100px";
  avatar.src = profile.avatar?.url || "";
  avatar.alt = profile.avatar?.alt || profile.name;

  const name = document.createElement("h2");
  name.className = "h4 fw-bold";
  name.textContent = profile.name;

  const bio = document.createElement("p");
  bio.textContent = profile.bio || "No bio available.";

  const credits = document.createElement("p");
  credits.className = "fw-bold text-primary";
  credits.textContent = `Credits: ${profile.credits}`;

  const editLink = document.createElement("a");
  editLink.href = "/edit-profile.html";
  editLink.className = "btn btn-outline-primary";
  editLink.textContent = "Edit profile";

  banner.addEventListener("error", () => banner.remove());
  avatar.addEventListener("error", () => avatar.remove());

  if (profile.banner?.url) {
    card.append(banner);
  }

  if (profile.avatar?.url) {
    body.append(avatar);
  }

  body.append(name, bio, credits, editLink);
  card.append(body);
  profileDetails.append(card);
}

async function loadMyListings() {
  const profile = getProfile();
  const token = getAccessToken();

  try {
    const { data } = await request(
      `/auction/profiles/${encodeURIComponent(profile.name)}/listings`,
      "GET",
      null,
      token,
    );

    myListings.replaceChildren();

    if (data.length === 0) {
      myListings.textContent = "You have not created any auctions yet.";
      return;
    }

    data.forEach((listing) => {
      const column = document.createElement("div");
      column.className = "col-12 col-sm-6 col-lg-4";

      const link = document.createElement("a");
      link.className = "card p-3 text-decoration-none text-dark";
      link.href = `/listing.html?id=${listing.id}`;
      link.textContent = listing.title;

      column.append(link);
      myListings.append(column);
    });
  } catch (error) {
    myListings.textContent = "Could not load your auctions.";
    console.error(error);
  }
}

async function loadMyBids() {
  const profile = getProfile();
  const token = getAccessToken();

  try {
    const { data } = await request(
      `/auction/profiles/${encodeURIComponent(profile.name)}/bids?_listings=true`,
      "GET",
      null,
      token,
    );

    myBids.replaceChildren();

    if (data.length === 0) {
      myBids.textContent = "You have not placed any bids yet.";
      return;
    }

    data.forEach((bid) => {
      if (!bid.listing) return;

      const column = document.createElement("div");
      column.className = "col-12 col-sm-6 col-lg-4";

      const link = document.createElement("a");
      link.className = "card p-3 text-decoration-none text-dark";
      link.href = `/listing.html?id=${bid.listing.id}`;
      link.textContent = `${bid.listing.title} – ${bid.amount} credits`;

      column.append(link);
      myBids.append(column);
    });

    if (!myBids.children.length) {
      myBids.textContent = "No associated auctions available.";
    }
  } catch (error) {
    myBids.textContent = "Could not load your bids.";
    console.error(error);
  }
}

if (requireAuth()) {
  renderHeader(getProfile());
  renderFooter();
  loadProfile();
  loadMyListings();
  loadMyBids();
}
