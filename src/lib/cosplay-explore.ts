import { characterCoverSql } from './character-covers';
import { publicRead } from './public-read-cache';

type Character = { id_personaje: number; nombre_personaje: string; id_universo: number | null; productsCount: number; gallery: {url:string}[] };
type Origin = { id_etiqueta: number; nombre_etiqueta: string; id_personaje: number };
type Universe = { id_universo: number; nombre_universo: string };

// Fetch only the eligible product set once; no correlated product scans.
export async function loadCosplayExplore(db: any, scope: string, universe: string | null, origin: string | null, discovery: boolean, requestedPage: number, pageSize: number, discoverySize: number) {
  const data = await publicRead(scope, ['cosplay-explore-v365'], async () => {
    // One indexed eligible-owner query, one origin query, one universe query and bounds.
    // Avoid per-chunk IN calls and preserve the same count, eligibility and ordering.
    const eligible = `SELECT pr.id_personaje, COUNT(*) AS n FROM productos pr INDEXED BY idx_store_cosplay_character_v4
      WHERE NULLIF(TRIM(pr.tipo_cosplay), '') IS NOT NULL AND pr.id_personaje IS NOT NULL GROUP BY pr.id_personaje`;
    const [productRows, tagRows, universeRows, bounds] = await Promise.all([
      db.prepare(`WITH counts AS (${eligible}) SELECT p.id_personaje,p.nombre_personaje,p.id_universo,c.n,
        ${characterCoverSql('c.id_personaje','cosplay')} AS cover FROM counts c JOIN personajes p ON p.id_personaje=c.id_personaje`).all(),
      db.prepare(`SELECT pe.id_personaje,e.id_etiqueta,e.nombre_etiqueta FROM (
        SELECT DISTINCT pr.id_personaje FROM productos pr INDEXED BY idx_store_cosplay_character_v4
        WHERE NULLIF(TRIM(pr.tipo_cosplay), '') IS NOT NULL AND pr.id_personaje IS NOT NULL
      ) c JOIN personajes_etiquetas pe ON pe.id_personaje=CAST(c.id_personaje AS TEXT) JOIN etiquetas e ON e.id_etiqueta=pe.id_etiqueta AND e.tipo_etiqueta='origen'`).all(),
      db.prepare('SELECT id_universo, nombre_universo FROM universos ORDER BY nombre_universo ASC').all(),
      db.prepare('SELECT (SELECT id_personaje FROM personajes ORDER BY id_personaje ASC LIMIT 1) AS min_id, (SELECT id_personaje FROM personajes ORDER BY id_personaje DESC LIMIT 1) AS max_id').first(),
    ]);
    const characters: Character[] = (productRows.results || []).map((p:any)=>({id_personaje:p.id_personaje,nombre_personaje:p.nombre_personaje,id_universo:p.id_universo,productsCount:Number(p.n),gallery:typeof p.cover==='string'?[{url:p.cover}]:[]}));
    const relations: Origin[] = tagRows.results || [];
    const universes: Universe[] = universeRows.results || [];
    return { characters, relations, universes, bounds };
  });
  // SQLite BINARY ordering uses UTF-8 bytes, not locale collation.
  const encoder = new TextEncoder();
  const compare = (a: string, b: string) => { const x = encoder.encode(a), y = encoder.encode(b); for (let i = 0; i < Math.min(x.length,y.length); i++) if (x[i] !== y[i]) return x[i]-y[i]; return x.length-y.length; };
  const origins = [...new Map(data.relations.map(r => [String(r.id_etiqueta), {id: String(r.id_etiqueta), label: r.nombre_etiqueta}])).values()].sort((a,b) => compare(a.label,b.label));
  const universeIds = new Set(data.characters.map(c => String(c.id_universo)));
  const universos = data.universes.filter(u => universeIds.has(String(u.id_universo))).map(u => ({id: String(u.id_universo), title: u.nombre_universo, imageUrl: null}));
  const originIds = new Set(data.relations.filter(r => String(r.id_etiqueta) === origin).map(r => Number(r.id_personaje)));
  let selected = data.characters.filter(c => (!universe || String(c.id_universo) === universe) && (!origin || originIds.has(Number(c.id_personaje))));
  let totalCharacters = 0, totalPages = 1, currentPage = 1;
  if (discovery) {
    selected=selected.filter(c=>c.gallery.length>0);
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
  return { origins, universos, totalCharacters, totalPages, currentPage, personajes: selected };
}
