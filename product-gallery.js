import { getProductImages, getProductPlaceholderImage } from "./data.js";

const stage = document.getElementById("galleryOpen");
const stageImage = document.getElementById("galleryImage");
const stageCaption = document.getElementById("galleryCaption");
const strip = document.getElementById("mediaStrip");
const lightbox = document.getElementById("galleryLightbox");
const lightboxImage = document.getElementById("lightboxImage");
const lightboxCaption = document.getElementById("lightboxCaption");
let currentProduct;
let galleryImages = [];
let activeImageIndex = 0;

function buildImages(product) {
  const images = getProductImages(product);
  const isArtwork = images[0].startsWith("data:image/svg+xml");
  if (isArtwork) {
    return [
      { src: images[0], label: "Winter scene" },
      { src: images[0], label: "Figurine detail" },
      { src: images[0], label: "Glass globe" }
    ].map((image) => ({ ...image, alt: `${product.name} — ${image.label}` }));
  }
  return images.map((src, index) => ({
    src,
    label: `View ${String(index + 1).padStart(2, "0")}`,
    alt: `${product.name} — view ${index + 1}`
  }));
}

function setImageSource(image, item) {
  image.onerror = () => {
    image.onerror = null;
    image.src = getProductPlaceholderImage(currentProduct);
  };
  image.src = item.src;
  image.alt = item.alt;
}

function selectImage(index) {
  activeImageIndex = (index + galleryImages.length) % galleryImages.length;
  const selected = galleryImages[activeImageIndex];
  setImageSource(stageImage, selected);
  stageCaption.textContent = selected.label;
  stage.setAttribute("aria-label", `Open ${selected.alt} in full screen`);

  [...strip.querySelectorAll(".thumb")].forEach((button, buttonIndex) => {
    const active = buttonIndex === activeImageIndex;
    button.classList.toggle("active", active);
    button.setAttribute("aria-pressed", String(active));
  });
  if (lightbox.open) showLightboxImage();
}

function showLightboxImage() {
  const selected = galleryImages[activeImageIndex];
  setImageSource(lightboxImage, selected);
  lightboxCaption.textContent = `${currentProduct.name} · ${selected.label}`;
}

function renderGallery(product) {
  currentProduct = product;
  galleryImages = buildImages(product);
  strip.replaceChildren();

  galleryImages.forEach((image, index) => {
    const button = document.createElement("button");
    const thumbnail = document.createElement("img");
    const label = document.createElement("span");
    button.type = "button";
    button.className = "thumb";
    button.setAttribute("aria-label", image.label);
    button.setAttribute("aria-pressed", "false");
    thumbnail.className = "thumb-image";
    thumbnail.alt = "";
    setImageSource(thumbnail, image);
    label.className = "thumb-label";
    label.textContent = image.label;
    button.append(thumbnail, label);
    button.addEventListener("click", () => selectImage(index));
    strip.appendChild(button);
  });
  selectImage(0);
}

function openLightbox() {
  showLightboxImage();
  lightbox.showModal();
  document.getElementById("lightboxClose").focus();
}

export function updateProductGallery(product) {
  renderGallery(product);
}

stage.addEventListener("click", openLightbox);
document.getElementById("lightboxClose").addEventListener("click", () => lightbox.close());
document.getElementById("lightboxPrevious").addEventListener("click", () => selectImage(activeImageIndex - 1));
document.getElementById("lightboxNext").addEventListener("click", () => selectImage(activeImageIndex + 1));
lightbox.addEventListener("click", (event) => {
  if (event.target === lightbox) lightbox.close();
});
lightbox.addEventListener("close", () => stage.focus());
lightbox.addEventListener("keydown", (event) => {
  if (event.key === "ArrowLeft") {
    event.preventDefault();
    selectImage(activeImageIndex - 1);
  } else if (event.key === "ArrowRight") {
    event.preventDefault();
    selectImage(activeImageIndex + 1);
  } else if (event.key === "Escape") {
    event.preventDefault();
    lightbox.close();
  }
});
