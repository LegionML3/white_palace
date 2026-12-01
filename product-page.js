import { CATALOG_ITEMS, PRICING_CONFIG, THEMES, getItemPrice } from "./data.js";
import { updateProductGallery } from "./product-gallery.js";

const products = CATALOG_ITEMS.map((item) => ({
  ...item,
  price: getItemPrice(item)
}));

let currentProduct;

function formatMoney(value) {
  return `${PRICING_CONFIG.currencySymbol}${value.toFixed(2)}`;
}

function resolveProduct() {
  const requestedId = new URLSearchParams(window.location.search).get("id");
  const product = products.find((item) => item.id === requestedId) || resolveLegacyProduct(requestedId);
  if (!requestedId) return products[0];
  if (!product) {
    const notice = document.getElementById("productNotice");
    notice.hidden = false;
    notice.textContent = "That snow globe link is no longer available. Showing a featured design instead.";
    return products[0];
  }
  return product;
}

function resolveLegacyProduct(requestedId) {
  if (!requestedId) return null;
  const edition = requestedId.endsWith("-premium")
    ? "premium-tree"
    : requestedId.endsWith("-standard") ? "regular" : null;
  const theme = THEMES.find((name) =>
    requestedId.startsWith(`${name.toLowerCase().replace(/\s+/g, "-")}-`)
  );
  return edition && theme ? findMatchingProduct(theme, edition) : null;
}

function renderThemeOptions() {
  const themeOptions = document.getElementById("themeOptions");
  themeOptions.replaceChildren();
  THEMES.forEach((theme) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "option-button";
    button.dataset.theme = theme;
    button.textContent = theme;
    button.setAttribute("aria-pressed", "false");
    button.addEventListener("click", () => {
      updateProduct(findMatchingProduct(theme, currentProduct.edition));
    });
    themeOptions.appendChild(button);
  });
}

function updateProduct(product, updateUrl = true) {
  if (!product) return;
  currentProduct = product;
  document.title = `${product.name} | White Palace`;
  document.getElementById("productTitle").textContent = product.name;
  document.getElementById("themeBadge").textContent = product.theme;
  document.getElementById("breadcrumbTheme").textContent = product.theme;
  document.getElementById("productHook").textContent = product.hook;
  document.getElementById("craftLine").textContent = product.craftLine;
  document.getElementById("makerNote").textContent = product.makerNote;
  document.getElementById("editionKicker").textContent = product.hasTree ? "Premium edition" : "Regular edition";
  document.getElementById("specFigurine").textContent = product.theme;
  document.getElementById("specEdition").textContent = product.hasTree ? "Premium + Tree" : "Regular";
  document.getElementById("specVessel").textContent = product.hasTree ? "Glass globe · mini tree" : "Glass globe";

  const price = getItemPrice(product);
  const priceText = formatMoney(price);
  document.getElementById("specPrice").textContent = priceText;
  document.getElementById("reservationStatus").textContent = "";

  document.querySelectorAll("#themeOptions [data-theme]").forEach((button) => {
    const active = button.dataset.theme === product.theme;
    button.classList.toggle("active", active);
    button.setAttribute("aria-pressed", String(active));
  });
  document.querySelectorAll("[data-edition]").forEach((button) => {
    const active = button.dataset.edition === product.edition;
    button.classList.toggle("active", active);
    button.setAttribute("aria-pressed", String(active));
  });

  updateProductGallery(product);
  if (updateUrl) {
    const url = new URL(window.location.href);
    url.searchParams.set("id", product.id);
    window.history.replaceState({}, "", url);
  }
}

function findMatchingProduct(theme, edition) {
  return products.find((product) => product.theme === theme && product.edition === edition);
}

document.querySelectorAll("[data-edition]").forEach((button) => {
  button.addEventListener("click", () => {
    updateProduct(findMatchingProduct(currentProduct.theme, button.dataset.edition));
  });
});

renderThemeOptions();
currentProduct = resolveProduct();
updateProduct(currentProduct, false);

document.getElementById("reserveButton").addEventListener("click", () => {
  const quantity = Number(document.getElementById("quantity").value);
  document.dispatchEvent(new CustomEvent("whitepalace:preorder", {
    detail: { productId: currentProduct.id, quantity }
  }));
});
