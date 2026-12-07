let imageCount = 1;

export function addImageField(mediaFields, media = {}) {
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

  group.querySelector(".image-url").value = media.url || "";
  group.querySelector(".image-alt").value = media.alt || "";

  group.querySelector("button").addEventListener("click", () => {
    group.remove();
  });

  mediaFields.append(group);
}

export function getListingFormData(form) {
  const formData = new FormData(form);

  const title = formData.get("title").trim();
  const description = formData.get("description").trim();

  if (!title) {
    throw new Error("Please enter a title.");
  }

  const tags = formData
    .get("tags")
    .split(",")
    .map((tag) => tag.trim().toLowerCase())
    .filter(Boolean);

  const media = Array.from(form.querySelectorAll(".media-group"))
    .map((group) => ({
      url: group.querySelector(".image-url").value.trim(),
      alt: group.querySelector(".image-alt").value.trim(),
    }))
    .filter((image) => image.url);

  if (media.some((image) => !/^https?:\/\//i.test(image.url))) {
    throw new Error("Please use valid HTTP or HTTPS image URLs.");
  }

  return {
    title,
    description,
    tags,
    media,
  };
}
