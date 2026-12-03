// Canonical product cover. No R2 listing, img_load or legacy character image lookup.
// Do not expose a cover that is sensitive, unknown or contradicted by gallery metadata.
export function publicProductCover(p = 'pr'): string {
  return `${p}.contenido_sensible=0 AND ${p}.img_producto LIKE 'https://%'
    AND EXISTS (SELECT 1 FROM edicion_producto ep JOIN edicion_imagenes ei ON ei.id_edicion_producto=ep.id_edicion_producto WHERE ep.id_producto=${p}.id_producto AND ei.img_url=${p}.img_producto AND ei.nivel_contenido='safe')
    AND NOT EXISTS (SELECT 1 FROM edicion_producto ep JOIN edicion_imagenes ei ON ei.id_edicion_producto=ep.id_edicion_producto WHERE ep.id_producto=${p}.id_producto AND ei.img_url=${p}.img_producto AND COALESCE(ei.nivel_contenido,'')<>'safe')`;
}
export function coverGallery(value: string | null | undefined): {url:string}[] {
  try {const parsed=JSON.parse(value || '[]');return [...new Set<string>(Array.isArray(parsed)?parsed.filter((x:unknown):x is string=>typeof x==='string'&&x.startsWith('https://')):[])].map(url=>({url}));} catch {return [];}
}
