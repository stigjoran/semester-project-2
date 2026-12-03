import { clearSession, getProfile, getAccessToken } from "../utils/auth.js";
import { request } from "../api/client.js";
export function renderHeader(profile = null) {
  const header = document.querySelector("#header");

  header.innerHTML = `
    <nav class="navbar navbar-expand-md" aria-label="Main navigation">
      <div class="container">

        <a href="/" class="navbar-brand fw-bold">
          Nor<span class="text-primary">Bid</span>
        </a>

        <button
          class="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#mainNavigation"
          aria-controls="mainNavigation"
          aria-expanded="false"
          aria-label="Toggle navigation"
        >
          <span class="navbar-toggler-icon"></span>
        </button>

        <div class="collapse navbar-collapse" id="mainNavigation">
          <div class="navbar-nav ms-auto gap-2 py-2 py-md-0">

            <a href="/" class="nav-link">Auctions</a>

            ${
              profile
                ? `
                  <span class="nav-link fw-bold">
                    Credits: <span id="credit-balance">${Number(profile.credits ?? 0)}</span>
                  </span>

                  <a href="/create.html" class="nav-link">Create auction</a>
                  <a href="/profile.html" class="nav-link">Profile</a>

                  <button id="logout-button" class="btn btn-outline-dark" type="button">
                    Log out
                  </button>
                `
                : `
                  <a href="/login.html" class="btn btn-outline-dark">Log in</a>
                  <a href="/register.html" class="btn btn-primary">Register</a>
                `
            }

          </div>
        </div>

      </div>
    </nav>
  `;

  const logoutButton = document.querySelector("#logout-button");

  if (logoutButton) {
    logoutButton.addEventListener("click", () => {
      clearSession();
      window.location.href = "/";
    });
  }
}

export function updateCreditBalance(credits) {
  const creditBalance = document.querySelector("#credit-balance");

  if (creditBalance) {
    creditBalance.textContent = credits;
  }
}

export async function refreshCreditBalance() {
  const profile = getProfile();
  const token = getAccessToken();

  if (!profile || !token) {
    return;
  }

  const { data } = await request(
    `/auction/profiles/${encodeURIComponent(profile.name)}`,
    "GET",
    null,
    token,
  );

  updateCreditBalance(data.credits);
}
