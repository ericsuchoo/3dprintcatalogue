import { publicRead } from './public-read-cache';

type Character = { id_personaje: number; nombre_personaje: string; id_universo: number | null; productsCount: number; img_personaje: string | null };
type Origin = { id_etiqueta: number; nombre_etiqueta: string; id_personaje: number };
type Universe = { id_universo: number; nombre_universo: string; img_universo: string | null };

// Fetch only the eligible product set once; no correlated product scans.
export async function loadCosplayExplore(db: any, scope: string, universe: string | null, origin: string | null, discovery: boolean, requestedPage: number, pageSize: number, discoverySize: number) {
  const data = await publicRead(scope, ['cosplay-explore-v3'], async () => {
    const products = (await db.prepare(`SELECT id_personaje, id_producto, img_producto FROM productos INDEXED BY idx_store_cosplay_character_v4 WHERE NULLIF(TRIM(tipo_cosplay), '') IS NOT NULL ORDER BY id_personaje, id_producto DESC`).all()).results || [];
    const grouped = new Map<number, { count: number; cover: string | null }>();
    for (const p of products) {
      if (p.id_personaje == null) continue;
      const id = Number(p.id_personaje);
      const entry = grouped.get(id) || { count: 0, cover: null };
      entry.count++;
      if (!entry.cover && p.img_producto != null && String(p.img_producto).replace(/^ +| +$/g, '') !== '') entry.cover = p.img_producto;
      grouped.set(id, entry);
    }
    const ids = [...grouped.keys()];
    const characters: Character[] = [];
    const relations: Origin[] = [];
    // D1 limits bound parameters per statement; keep batches below 100.
    for (let i = 0; i < ids.length; i += 90) {
      const chunk = ids.slice(i, i + 90);
      const placeholders = chunk.map(() => '?').join(',');
      const rows = (await db.prepare(`SELECT id_personaje, nombre_personaje, id_universo FROM personajes WHERE id_personaje IN (${placeholders})`).bind(...chunk).all()).results || [];
      for (const p of rows) {
        const g = grouped.get(Number(p.id_personaje))!;
        characters.push({...p, productsCount: g.count, img_personaje: g.cover});
      }
      const tags = (await db.prepare(`SELECT pe.id_personaje, e.id_etiqueta, e.nombre_etiqueta FROM personajes_etiquetas pe JOIN etiquetas e ON e.id_etiqueta = pe.id_etiqueta WHERE pe.id_personaje IN (${placeholders}) AND e.tipo_etiqueta = 'origen'`).bind(...chunk).all()).results || [];
      relations.push(...tags);
    }
    const universes: Universe[] = (await db.prepare('SELECT id_universo, nombre_universo, img_universo FROM universos ORDER BY nombre_universo ASC').all()).results || [];
    const bounds = await db.prepare('SELECT (SELECT id_personaje FROM personajes ORDER BY id_personaje ASC LIMIT 1) AS min_id, (SELECT id_personaje FROM personajes ORDER BY id_personaje DESC LIMIT 1) AS max_id').first();
    return { characters, relations, universes, bounds };
  });
  // SQLite BINARY ordering uses UTF-8 bytes, not locale collation.
  const encoder = new TextEncoder();
  const compare = (a: string, b: string) => { const x = encoder.encode(a), y = encoder.encode(b); for (let i = 0; i < Math.min(x.length,y.length); i++) if (x[i] !== y[i]) return x[i]-y[i]; return x.length-y.length; };
  const origins = [...new Map(data.relations.map(r => [String(r.id_etiqueta), {id: String(r.id_etiqueta), label: r.nombre_etiqueta}])).values()].sort((a,b) => compare(a.label,b.label));
  const universeIds = new Set(data.characters.map(c => String(c.id_universo)));
  const universos = data.universes.filter(u => universeIds.has(String(u.id_universo))).map(u => ({id: String(u.id_universo), title: u.nombre_universo, imageUrl: u.img_universo ?? null}));
  const originIds = new Set(data.relations.filter(r => String(r.id_etiqueta) === origin).map(r => Number(r.id_personaje)));
  let selected = data.characters.filter(c => (!universe || String(c.id_universo) === universe) && (!origin || originIds.has(Number(c.id_personaje))));
  let totalCharacters = 0, totalPages = 1, currentPage = 1;
  if (discovery) {
    const min = Number(data.bounds?.min_id || 0), max = Number(data.bounds?.max_id || 0);
    if (min > 0 && max >= min) {
      const start = min + ((Math.floor(Date.now()/86400000)*7) % (max-min+1));
      selected.sort((a,b) => Number(a.id_personaje)-Number(b.id_personaje));
      selected = [...selected.filter(c => c.id_personaje >= start), ...selected.filter(c => c.id_personaje < start)].slice(0,discoverySize);
    } else selected = [];
  } else {
    selected.sort((a,b) => compare(a.nombre_personaje,b.nombre_personaje) || a.id_personaje-b.id_personaje);
    totalCharacters = selected.length;
    totalPages = Math.max(1,Math.ceil(totalCharacters/pageSize));
    currentPage = Math.min(requestedPage,totalPages);
    selected = selected.slice((currentPage-1)*pageSize,currentPage*pageSize);
  }
  // Only fetch fallback images for the visible cards, never mutate cached rows.
  const missing = selected.filter(c => !c.img_personaje).map(c => c.id_personaje);
  const fallback = new Map<number,string>();
  if (missing.length) {
    const rows = (await db.prepare(`SELECT p.id_personaje, (SELECT pi.url FROM personajes_imagenes pi WHERE pi.id_personaje = p.id_personaje ORDER BY pi.es_principal DESC, pi.orden ASC LIMIT 1) AS url FROM personajes p WHERE p.id_personaje IN (${missing.map(() => '?').join(',')})`).bind(...missing).all()).results || [];
    for (const r of rows) fallback.set(Number(r.id_personaje),r.url);
  }
  return { origins, universos, totalCharacters, totalPages, currentPage, personajes: selected.map(c => ({...c, img_personaje: c.img_personaje ?? fallback.get(Number(c.id_personaje)) ?? null})) };
}
