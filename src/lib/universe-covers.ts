import { universeCoverQuery } from './character-covers';
import { publicRead } from './public-read-cache';

export async function loadUniverseCovers(db: any, scope: string): Promise<Record<string,string>> {
  const day = Math.floor(Date.now()/86400000);
  const load = async (): Promise<Record<string,string>> => {
    const rows = (await db.prepare(universeCoverQuery(day)).all()).results || [];
    return Object.fromEntries(rows.filter((r:any)=>typeof r.cover==='string' && r.cover.startsWith('https://')).map((r:any)=>[String(r.id_universo),r.cover]));
  };
  try {
    // Same daily key on home and explorer. A short edge TTL avoids stale safety
    // classifications and shares successful results across isolates in one POP.
    const edge = typeof caches !== 'undefined' ? await caches.open('universe-covers-v364').catch(()=>null) : null;
    if (!edge) return await publicRead(scope,['universe-covers-v364',day],load);
    const key = new Request(new URL(`/__cache/universe-covers-v364/${day}`, scope));
    const cached = await edge.match(key).catch(()=>undefined);
    if (cached) {
      try { return await cached.json() as Record<string,string>; } catch { /* regenerate */ }
    }
    const covers = await load();
    await edge.put(key,new Response(JSON.stringify(covers),{headers:{'Content-Type':'application/json','Cache-Control':'public, max-age=60'}})).catch(()=>{});
    return covers;
  } catch (error) {
    console.warn('universe covers unavailable', error);
    return {};
  }
}
