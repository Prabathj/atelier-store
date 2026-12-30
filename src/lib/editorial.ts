// Photos used in the page design. Catalogue photos are in the database.

function unsplash(photo: string, width = 1600): string {
  return `https://images.unsplash.com/photo-${photo}?w=${width}&q=80&auto=format`;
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
