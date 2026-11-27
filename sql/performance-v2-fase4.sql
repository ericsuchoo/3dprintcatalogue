-- Optional additive index; same predicate as public cosplay routes.
CREATE INDEX IF NOT EXISTS idx_store_cosplay_character_v4
ON productos(id_personaje, id_producto)
WHERE NULLIF(TRIM(tipo_cosplay), '') IS NOT NULL;
