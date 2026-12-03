// Canonical product cover. No R2 listing, img_load or legacy character image lookup.
// Do not expose a cover that is sensitive, unknown or contradicted by gallery metadata.
export function publicProductCover(p = 'pr'): string {
  return `${p}.contenido_sensible=0 AND ${p}.img_producto LIKE 'https://%'
    AND EXISTS (SELECT 1 FROM edicion_producto ep JOIN edicion_imagenes ei ON ei.id_edicion_producto=ep.id_edicion_producto WHERE ep.id_producto=${p}.id_producto AND ei.img_url=${p}.img_producto AND ei.nivel_contenido='safe')
    AND NOT EXISTS (SELECT 1 FROM edicion_producto ep JOIN edicion_imagenes ei ON ei.id_edicion_producto=ep.id_edicion_producto WHERE ep.id_producto=${p}.id_producto AND ei.img_url=${p}.img_producto AND COALESCE(ei.nivel_contenido,'')<>'safe')`;
}
// Use the existing owner/universe indexes and stop at the first eligible cover.
// Prefer figures (no cosplay type); use accessories only if no figure is eligible.
export type CoverMode = 'all' | 'figura' | 'cosplay';
export function characterCoverSql(owner: string, mode: CoverMode = 'all'): string {
  const figure = "NULLIF(TRIM(pr.tipo_cosplay), '') IS NULL";
  const cosplay = "NULLIF(TRIM(pr.tipo_cosplay), '') IS NOT NULL";
  const pick = (condition: string) => `(SELECT pr.img_producto FROM productos pr
    WHERE pr.id_personaje=${owner} AND ${condition} AND ${publicProductCover('pr')}
    ORDER BY pr.id_producto ASC LIMIT 1)`;
  if (mode === 'figura') return pick(figure);
  if (mode === 'cosplay') return pick(cosplay);
  return `COALESCE(${pick(figure)}, ${pick(cosplay)})`;
}

// Rotate a deterministic starting ID within each universe, not ORDER BY RANDOM().
// Only one URL per universe is returned; no lists of images or calls to R2.
export function universeCoverQuery(day: number): string {
  if (!Number.isSafeInteger(day) || day < 0 || day > 1000000) throw new Error('Invalid day');
  const figure = "NULLIF(TRIM(pr.tipo_cosplay), '') IS NULL";
  const cosplay = "NULLIF(TRIM(pr.tipo_cosplay), '') IS NOT NULL";
  const pick = (condition: string, after: boolean) => `(SELECT pr.img_producto FROM productos pr
    WHERE pr.id_universo=u.id_universo AND ${condition} ${after ? 'AND pr.id_producto>=u.start_id' : ''}
      AND ${publicProductCover('pr')} ORDER BY pr.id_producto LIMIT 1)`;
  return `WITH bounds AS (
    SELECT u.id_universo,
      (SELECT p.id_producto FROM productos p WHERE p.id_universo=u.id_universo ORDER BY p.id_producto LIMIT 1) AS lo,
      (SELECT p.id_producto FROM productos p WHERE p.id_universo=u.id_universo ORDER BY p.id_producto DESC LIMIT 1) AS hi
    FROM universos u
  ), pivots AS (
    SELECT id_universo, lo + ((${day} * 37) % (hi-lo+1)) AS start_id FROM bounds
  ) SELECT u.id_universo, COALESCE(${pick(figure,true)},${pick(figure,false)},${pick(cosplay,true)},${pick(cosplay,false)}) AS cover FROM pivots u`;
}
