/*
 * PRODUCT PHOTOS
 * Put each transparent product image in assets/products/<theme>/ and add its path below.
 * Designs without assigned photos use their themed snow-globe illustration.
 */
import { renderGlobe } from "./globe-art.js";

/*
 * WHITE PALACE CATALOG AND PRICING
 * Regular globes use REGULAR_PRICE; Premium (+ Tree) adds PREMIUM_TREE_ADDON.
 * Set priceOverride on an item only when that design needs a special price.
 */
const REGULAR_PRICE = 5;
const PREMIUM_TREE_ADDON = 0.5;
const CURRENCY_SYMBOL = "$";

export const PRODUCT_IMAGES = Object.freeze({
  Penguin: {
    "premium-tree": ["./assets/products/penguin/IMG_7589.webp"]
  },
  Santa: {
    regular: ["./assets/products/santa/IMG_7500.webp"],
    "premium-tree": ["./assets/products/santa/IMG_7568.webp"]
  },
  Star: {
    regular: ["./assets/products/star/IMG_7542.webp"],
    "premium-tree": ["./assets/products/star/IMG_7582.webp"]
  },
  Reindeer: {
    regular: ["./assets/products/reindeer/IMG_7546.webp"]
  },
  Elf: {
    regular: ["./assets/products/elf/IMG_7527.webp"],
    "premium-tree": ["./assets/products/elf/IMG_7556.webp"]
  },
  Snowman: {
    regular: [
      "./assets/products/snowman/IMG_7531.webp",
      "./assets/products/snowman/IMG_0964-removebg-preview.png",
      "./assets/products/snowman/IMG_0966-removebg-preview.png",
      "./assets/products/snowman/IMG_0969-removebg-preview.png"
    ],
    "premium-tree": ["./assets/products/snowman/IMG_7576.webp"]
  },
  "Christmas Tree": {
    regular: ["./assets/products/christmas-tree/IMG_7511.webp"],
    "premium-tree": ["./assets/products/christmas-tree/IMG_7584.webp"]
  }
});

export const PRICING_CONFIG = Object.freeze({
  regularPrice: REGULAR_PRICE,
  premiumTreeAddon: PREMIUM_TREE_ADDON,
  currencySymbol: CURRENCY_SYMBOL
});

export function getItemPrice(item) {
  if (Number.isFinite(item.priceOverride)) return item.priceOverride;
  const treeAddon = item.edition === "premium-tree" || item.hasTree ? PREMIUM_TREE_ADDON : 0;
  return REGULAR_PRICE + treeAddon;
}

export function getProductName(item) {
  return `${item.theme} Snow Globe${item.hasTree || item.edition === "premium-tree" ? " with Mini Tree" : ""}`;
}

export function getProductPlaceholderImage(product) {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(renderGlobe(product))}`;
}

export function getProductImages(product) {
  const productImages = Array.isArray(product.images)
    ? product.images
    : typeof product.images === "string" ? [product.images] : [];
  const validProductImages = productImages.filter((image) => typeof image === "string" && image.trim());
  const edition = product.edition === "premium-tree" || product.hasTree ? "premium-tree" : "regular";
  const validMappedImages = (PRODUCT_IMAGES[product.theme]?.[edition] || [])
    .filter((image) => typeof image === "string" && image.trim());
  const assignedImages = validProductImages.length ? validProductImages : validMappedImages;
  return assignedImages.length ? assignedImages : [getProductPlaceholderImage(product)];
}

const themeCopy = {
  Penguin: ["A quiet companion for the longest night.", "Hand-finished, one small winter at a time."],
  Santa: ["A little warmth, held beneath the snow.", "Made slowly, with a bright-eyed holiday spirit."],
  Star: ["A wish suspended in a winter sky.", "Each detail shaped and finished by hand."],
  Reindeer: ["A familiar silhouette, far from the tree.", "Made by hand for the stories we keep."],
  Elf: ["A glimmer of mischief in a still winter.", "Small-batch craft, with every detail considered."],
  Snowman: ["The first snow, gathered into a keepsake.", "Hand-finished and assembled in our winter studio."],
  "Christmas Tree": ["A forest of one, behind the glass.", "Carefully shaped to bring a little winter indoors."]
};

const themeSlugs = {
  "Christmas Tree": "christmas-tree"
};

const themes = ["Penguin", "Santa", "Star", "Reindeer", "Elf", "Snowman", "Christmas Tree"];
const editions = [
  { id: "regular", edition: "regular", version: "Regular", hasTree: false },
  { id: "premium", edition: "premium-tree", version: "Premium (+ Tree)", hasTree: true }
];

export const CATALOG_ITEMS = themes.flatMap((theme) => editions.map((edition) => {
  const [hook, makerNote] = themeCopy[theme];
  return {
    id: `${themeSlugs[theme] || theme.toLowerCase()}-${edition.id}`,
    name: `${theme} Snow Globe${edition.hasTree ? " with Mini Tree" : ""}`,
    theme,
    edition: edition.edition,
    version: edition.version,
    hasTree: edition.hasTree,
    hook,
    craftLine: "A hand-finished figurine, held in a glass winter scene.",
    makerNote
  };
}));

export const THEMES = Object.freeze([...themes]);
