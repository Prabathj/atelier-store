// Placeholder catalogue. Replace with database queries once product tables exist.

import type { Category, Collection, Product } from "./product";

function unsplash(photo: string, width = 1600): string {
  return `https://images.unsplash.com/photo-${photo}?w=${width}&q=80&auto=format`;
}

/** Square crop zoomed in on a point of the photo; x and y run from 0 to 1. */
function closeUp(photo: string, x: number, y: number): string {
  return `${unsplash(photo)}&h=1600&fit=crop&crop=focalpoint&fp-x=${x}&fp-y=${y}&fp-z=2`;
}

export const editorial = {
  hero: {
    image: unsplash("1483985988355-763728e1935b", 2800),
    alt: "Woman in sunglasses and a deep burgundy wool coat",
  },
  approach: {
    image: unsplash("1558769132-cb1aea458c5e"),
    alt: "Knitwear in cream, sand and rust hanging on a rail",
  },
  leather: {
    image: unsplash("1487222477894-8943e31ef7b2", 2800),
    alt: "Man in sunglasses wearing a brown leather jacket over a shirt and tie",
  },
};

export const collections: Collection[] = [
  {
    id: "bags",
    name: "Bags",
    image: unsplash("1539109136881-3be0616acf4b"),
    alt: "Woman in a long blue coat with a blush leather bag at her waist",
  },
  {
    id: "shoes",
    name: "Shoes",
    image: unsplash("1531310197839-ccf54634509e"),
    alt: "Tan leather ankle boots worn with dark trousers",
  },
  {
    id: "clothing",
    name: "Clothing",
    image: unsplash("1485968579580-b6d095142e6e"),
    alt: "Woman in a dark checked wool coat looking over her shoulder",
  },
];

export const bags: Product[] = [
  {
    id: "marlow-crossbody",
    category: "bags",
    name: "Marlow crossbody",
    detail: "Chestnut smooth leather",
    price: 1450,
    image: unsplash("1600857062241-98e5dba7f214"),
    alt: "Chestnut leather crossbody bag with a curved flap",
    closeUp: closeUp("1600857062241-98e5dba7f214", 0.45, 0.58),
    description: "A compact crossbody with a curved flap and a slim strap. Stitched panels keep its shape when it is full.",
    sizes: [
      { label: "One size", quantity: 8 },
    ],
  },
  {
    id: "lattice-tote",
    category: "bags",
    name: "Lattice tote",
    detail: "Cognac woven leather",
    price: 2280,
    image: unsplash("1598532163257-ae3c6b2524b6"),
    alt: "Cognac tote in wide woven leather with a chain",
    closeUp: closeUp("1598532163257-ae3c6b2524b6", 0.5, 0.6),
    description: "Wide strips of leather woven into a soft, roomy tote. The chain can be worn or tucked away.",
    sizes: [
      { label: "One size", quantity: 2 },
    ],
  },
  {
    id: "wren-satchel",
    category: "bags",
    name: "Wren satchel",
    detail: "Mauve grained leather",
    price: 1690,
    image: unsplash("1605733513597-a8f8341084e6"),
    alt: "Mauve grained leather satchel with two buckles",
    closeUp: closeUp("1605733513597-a8f8341084e6", 0.5, 0.6),
    description: "A small structured satchel with a top handle and two buckled straps.",
    sizes: [
      { label: "One size", quantity: 5 },
    ],
  },
  {
    id: "sable-mini",
    category: "bags",
    name: "Sable mini bag",
    detail: "Burgundy embossed leather",
    price: 1320,
    image: unsplash("1575032617751-6ddec2089882"),
    alt: "Hand holding a small burgundy embossed leather bag",
    closeUp: closeUp("1575032617751-6ddec2089882", 0.6, 0.65),
    description: "An upright mini bag in glossy embossed leather, closed with a gold-tone clasp.",
    sizes: [
      { label: "One size", quantity: 0 },
    ],
  },
];

export const shoes: Product[] = [
  {
    id: "alder-boot",
    category: "shoes",
    name: "Alder lace-up boot",
    detail: "Espresso leather",
    price: 890,
    image: unsplash("1608256246200-53e635b5b65f"),
    alt: "Pair of dark brown lace-up leather boots",
    closeUp: closeUp("1608256246200-53e635b5b65f", 0.55, 0.55),
    description: "A lace-up boot with a stitched cap toe and a low stacked heel, in leather that darkens with wear.",
    sizes: [
      { label: "EU 41", quantity: 4 },
      { label: "EU 42", quantity: 6 },
      { label: "EU 43", quantity: 1 },
      { label: "EU 44", quantity: 0 },
    ],
  },
  {
    id: "elise-pump",
    category: "shoes",
    name: "Elise pump",
    detail: "Bone textured leather",
    price: 760,
    image: unsplash("1535043934128-cf0b28d52f95"),
    alt: "Pair of bone pointed pumps with a slim heel",
    closeUp: closeUp("1535043934128-cf0b28d52f95", 0.4, 0.65),
    description: "A pointed pump on a slim heel, in finely textured leather.",
    sizes: [
      { label: "EU 36", quantity: 0 },
      { label: "EU 37", quantity: 1 },
      { label: "EU 38", quantity: 2 },
      { label: "EU 39", quantity: 0 },
    ],
  },
  {
    id: "hale-monk",
    category: "shoes",
    name: "Hale monk strap",
    detail: "Walnut calf leather",
    price: 940,
    image: unsplash("1533867617858-e7b97e060509"),
    alt: "Pair of walnut double monk strap shoes",
    closeUp: closeUp("1533867617858-e7b97e060509", 0.5, 0.45),
    description: "Two buckled straps over a clean cap toe. Formal enough for a suit, easy enough without one.",
    sizes: [
      { label: "EU 41", quantity: 3 },
      { label: "EU 42", quantity: 5 },
      { label: "EU 43", quantity: 4 },
      { label: "EU 44", quantity: 2 },
    ],
  },
  {
    id: "fen-brogue",
    category: "shoes",
    name: "Fen brogue",
    detail: "Sage suede",
    price: 820,
    image: unsplash("1560343090-f0409e92791a"),
    alt: "Sage green suede brogue on a pale pink plinth",
    closeUp: closeUp("1560343090-f0409e92791a", 0.5, 0.65),
    description: "A lace-free brogue in soft suede, with punched detailing and a natural-toned sole.",
    sizes: [
      { label: "EU 37", quantity: 2 },
      { label: "EU 38", quantity: 4 },
      { label: "EU 39", quantity: 3 },
      { label: "EU 40", quantity: 0 },
    ],
  },
  {
    id: "ines-pump",
    category: "shoes",
    name: "Ines pump",
    detail: "Midnight suede",
    price: 780,
    image: unsplash("1515347619252-60a4bf4fff4f"),
    alt: "Hand holding a pair of midnight blue suede pumps",
    closeUp: closeUp("1515347619252-60a4bf4fff4f", 0.5, 0.6),
    description: "A rounded suede pump with a contrasting heel.",
    sizes: [
      { label: "EU 36", quantity: 0 },
      { label: "EU 37", quantity: 0 },
      { label: "EU 38", quantity: 0 },
      { label: "EU 39", quantity: 0 },
    ],
  },
];

export const clothing: Product[] = [
  {
    id: "camden-coat",
    category: "clothing",
    name: "Camden belted coat",
    detail: "Camel wool",
    price: 2950,
    image: unsplash("1539533018447-63fcce2678e3"),
    alt: "Camel wool coat tied at the waist",
    closeUp: closeUp("1539533018447-63fcce2678e3", 0.5, 0.3),
    description: "A knee-length wool coat with wide lapels and a tie belt. Cut with room for a knit underneath.",
    sizes: [
      { label: "XS", quantity: 2 },
      { label: "S", quantity: 5 },
      { label: "M", quantity: 4 },
      { label: "L", quantity: 1 },
    ],
  },
  {
    id: "orla-bomber",
    category: "clothing",
    name: "Orla bomber",
    detail: "Terracotta satin",
    price: 1180,
    image: unsplash("1591047139829-d91aecb6caea"),
    alt: "Terracotta bomber jacket on a hanger",
    closeUp: closeUp("1591047139829-d91aecb6caea", 0.5, 0.4),
    description: "A light bomber with a ribbed collar, cuffs and hem, and a zipped pocket on the sleeve.",
    sizes: [
      { label: "S", quantity: 3 },
      { label: "M", quantity: 6 },
      { label: "L", quantity: 4 },
    ],
  },
  {
    id: "rook-biker",
    category: "clothing",
    name: "Rook biker jacket",
    detail: "Black leather",
    price: 3400,
    image: unsplash("1551028719-00167b16eac5"),
    alt: "Black leather biker jacket laid on white fabric",
    closeUp: closeUp("1551028719-00167b16eac5", 0.45, 0.8),
    description: "A classic biker shape with snap lapels and zipped pockets, in smooth black leather.",
    sizes: [
      { label: "S", quantity: 0 },
      { label: "M", quantity: 1 },
      { label: "L", quantity: 1 },
    ],
  },
  {
    id: "isla-poncho",
    category: "clothing",
    name: "Isla fringed poncho",
    detail: "Ecru open-knit cotton",
    price: 690,
    image: unsplash("1434389677669-e08b4cac3105"),
    alt: "Ecru knitted poncho with a fringed hem on a hanger",
    closeUp: closeUp("1434389677669-e08b4cac3105", 0.5, 0.5),
    description: "An open-knit cotton layer with a soft V neckline and a long fringed hem.",
    sizes: [
      { label: "One size", quantity: 7 },
    ],
  },
];

const products = [...bags, ...shoes, ...clothing];

export function getProducts(): Product[] {
  return products;
}

export function getProduct(id: string): Product | undefined {
  return products.find((product) => product.id === id);
}

export function getCategoryName(category: Category): string {
  return collections.find(({ id }) => id === category)?.name ?? category;
}

/** Products from the same category first, then the rest of the catalogue. */
export function getRelatedProducts(product: Product, count = 4): Product[] {
  const others = products.filter(({ id }) => id !== product.id);
  return [
    ...others.filter(({ category }) => category === product.category),
    ...others.filter(({ category }) => category !== product.category),
  ].slice(0, count);
}
