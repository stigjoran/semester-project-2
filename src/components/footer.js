export function renderFooter() {
  const footer = document.querySelector("#footer");

  footer.innerHTML = `
    <div class="container py-4 text-center">
      <p class="fw-bold mb-1">
        Nor<span class="text-primary">Bid</span>
      </p>
      <p class="small text-body-secondary mb-0">
        &copy; ${new Date().getFullYear()} NorBid. Student auctions.
      </p>
    </div>
  `;
}
