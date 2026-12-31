-- Sample dates for the starting catalogue, matching src/db/seed-data.ts. Other products are not changed.
UPDATE "products" SET "created_at" = sample.created_at
FROM (VALUES
  ('camden-coat', timestamptz '2026-12-14 00:00:00+00'),
  ('wren-satchel', timestamptz '2026-12-10 00:00:00+00'),
  ('fen-brogue', timestamptz '2026-12-07 00:00:00+00'),
  ('rook-biker', timestamptz '2026-12-01 00:00:00+00'),
  ('lattice-tote', timestamptz '2026-11-26 00:00:00+00'),
  ('alder-boot', timestamptz '2026-11-20 00:00:00+00'),
  ('isla-poncho', timestamptz '2026-11-12 00:00:00+00'),
  ('elise-pump', timestamptz '2026-11-05 00:00:00+00'),
  ('marlow-crossbody', timestamptz '2026-10-22 00:00:00+00'),
  ('orla-bomber', timestamptz '2026-10-15 00:00:00+00'),
  ('hale-monk', timestamptz '2026-10-08 00:00:00+00'),
  ('ines-pump', timestamptz '2026-09-24 00:00:00+00'),
  ('sable-mini', timestamptz '2026-09-17 00:00:00+00')
) AS sample(id, created_at)
WHERE "products"."id" = sample.id;
