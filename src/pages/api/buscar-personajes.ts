import { publicRead, asciiFold } from "../../lib/public-read-cache";
import { measuredD1 } from "../../lib/d1-metrics";

import type { APIRoute } from "astro";

export const prerender = false;

type CharacterRow = {
  id_personaje: number;
  nombre_personaje: string;
  nombre_universo: string | null;
  img_personaje: string | null;
};

const MAX_RESULTS = 12;

const responseHeaders = {
  "Content-Type": "application/json; charset=utf-8",
  "Cache-Control": "no-store",
};

function jsonResponse(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: responseHeaders,
  });
}

/*
 * Genera el límite superior exclusivo de un prefijo.
 *
 * Ejemplo:
 * "Wolv" -> "Wolw"
 *
 * Evita utilizar LIKE 'texto%' para la primera
 * fase, aprovechando el índice de nombre existente.
 */
function nextPrefix(value: string): string | null {
  const chars = Array.from(value);

  for (let i = chars.length - 1; i >= 0; i--) {
    const code = chars[i].codePointAt(0)!;

    if (code < 0x10ffff) {
      chars[i] = String.fromCodePoint(code + 1);
      return chars.slice(0, i + 1).join("");
    }
  }

  return null;
}

export const GET: APIRoute = async ({
  request,
  locals,
}) => {
  const url = new URL(request.url);

  const query = (url.searchParams.get("q") || "")
    .trim()
    .slice(0, 80);

  const rawIds = url.searchParams.get("ids")?.slice(0, 2048) ?? null;

  if (rawIds === null && query.length < 2) {
    return jsonResponse({ results: [] });
  }

  const cosplayOnly = url.searchParams.get("tipoProducto") === "cosplay";
  const cosplayWhere = cosplayOnly
    ? `AND EXISTS (
        SELECT 1 FROM productos cosplay INDEXED BY idx_store_cosplay_character_v4
        WHERE cosplay.id_personaje = p.id_personaje
          AND NULLIF(TRIM(cosplay.tipo_cosplay), '') IS NOT NULL
      )`
    : "";

  const db = measuredD1((locals as any).runtime?.env?.DB, "src/pages/api/buscar-personajes.ts");

  if (!db) {
    return jsonResponse(
      { error: "DB no disponible" },
      503
    );
  }

  try {
    /*
     * FASE 1
     *
     * Búsqueda indexada por prefijo.
     *
     * Utilizamos el índice existente sobre
     * nombre_personaje con comparación BINARY.
     *
     * Como el índice probado utiliza orden
     * binario, esta fase distingue mayúsculas.
     *
     * Probamos primero el nombre tal como fue
     * escrito y después con inicial mayúscula.
     */

    const normalized =
      query.charAt(0).toUpperCase() +
      query.slice(1);

    const prefixVariants = Array.from(
      new Set([normalized, query])
    );

    const selected = new Map<number, CharacterRow>();

    const characterFields = `
      p.id_personaje,
      p.nombre_personaje,
      u.nombre_universo,

      ${cosplayOnly ? `COALESCE(
        (SELECT pr.img_producto
         FROM productos pr INDEXED BY idx_store_cosplay_character_v4
         WHERE pr.id_personaje = p.id_personaje
           AND NULLIF(TRIM(pr.tipo_cosplay), '') IS NOT NULL
           AND NULLIF(TRIM(pr.img_producto), '') IS NOT NULL
         ORDER BY pr.id_producto DESC LIMIT 1),
        (SELECT pi.url FROM personajes_imagenes pi
         WHERE pi.id_personaje = p.id_personaje
         ORDER BY pi.es_principal DESC, pi.orden ASC LIMIT 1)
      )` : `(
        SELECT pi.url
        FROM personajes_imagenes pi
        WHERE pi.id_personaje = p.id_personaje
        ORDER BY pi.es_principal DESC, pi.orden ASC
        LIMIT 1
      )`} AS img_personaje
    `;

    // Recuperación puntual de favoritos del buscador de la portada.
    // Límite estricto; usa la clave primaria, sin leer todo el catálogo.
    if (rawIds !== null) {
      const ids = Array.from(new Set(
        rawIds.split(",")
          .slice(0, 40)
          .map((value) => Number(value.trim()))
          .filter((id) => Number.isSafeInteger(id) && id > 0)
      ));

      if (!ids.length) return jsonResponse({ results: [] });

      const result = await db.prepare(`
        SELECT ${characterFields}
        FROM personajes p
        LEFT JOIN universos u ON u.id_universo = p.id_universo
        WHERE p.id_personaje IN (${ids.map(() => "?").join(",")})
        LIMIT 40
      `).bind(...ids).all();

      return jsonResponse({
        results: ((result.results || []) as CharacterRow[]).map((row) => ({
          id: String(row.id_personaje),
          name: row.nombre_personaje,
          universe: row.nombre_universo || "",
          image: row.img_personaje || "",
        })),
      });
    }

    for (const prefix of prefixVariants) {
      if (selected.size >= MAX_RESULTS) break;

      const upper = nextPrefix(prefix);

      if (!upper) continue;

      const prefixSql = `
        SELECT
          ${characterFields}

        FROM personajes p

        LEFT JOIN universos u
          ON u.id_universo = p.id_universo

        WHERE
          p.nombre_personaje >= ?
          AND p.nombre_personaje < ?
          ${cosplayWhere}

        ORDER BY
          p.nombre_personaje ASC,
          p.id_personaje ASC

        LIMIT ?
      `;

      const prefixRes = await db
        .prepare(prefixSql)
        .bind(
          prefix,
          upper,
          MAX_RESULTS - selected.size
        )
        .all();

      const rows =
        (prefixRes.results || []) as CharacterRow[];

      for (const row of rows) {
        selected.set(
          Number(row.id_personaje),
          row
        );
      }
    }

    /*
     * FASE 2
     *
     * Si todavía faltan coincidencias,
     * buscamos dentro del nombre o universo.
     *
     * Esta fase conserva la funcionalidad
     * anterior del buscador.
     *
     * Puede requerir un recorrido mayor,
     * por lo que mediremos su costo en D1.
     */

    if (selected.size < MAX_RESULTS) {
      // Cache only the public name index, never galleries or user state.
      // Preserve the original binary SQL ordering and literal LIKE semantics.
      const index = await publicRead<CharacterRow[]>(url.origin, ["search-index", cosplayOnly], async () => {
        const [res, universes] = await Promise.all([
          db.prepare(`
            SELECT p.id_personaje, p.nombre_personaje, p.id_universo
            ${cosplayOnly ? `FROM (
              SELECT DISTINCT id_personaje FROM productos INDEXED BY idx_store_cosplay_character_v4
              WHERE NULLIF(TRIM(tipo_cosplay), '') IS NOT NULL
            ) eligible CROSS JOIN personajes p ON p.id_personaje = eligible.id_personaje` : "FROM personajes p"}
            ORDER BY p.nombre_personaje ASC, p.id_personaje ASC
          `).all(),
          db.prepare("SELECT id_universo, nombre_universo FROM universos").all(),
        ]);
        const names = new Map((universes.results || []).map((u: any) => [String(u.id_universo), u.nombre_universo]));
        return (res.results || []).map((p: any) => ({...p, nombre_universo: p.id_universo == null ? null : names.get(String(p.id_universo)) ?? null, img_personaje: null})) as CharacterRow[];
      });
      const needle = asciiFold(query);
      const ids = index.filter(row =>
        asciiFold(row.nombre_personaje || "").includes(needle) ||
        asciiFold(row.nombre_universo || "").includes(needle)
      ).slice(0, MAX_RESULTS).map(row => row.id_personaje);
      const partialRes = ids.length ? await db.prepare(`
        SELECT ${characterFields}
        FROM personajes p LEFT JOIN universos u ON u.id_universo = p.id_universo
        WHERE p.id_personaje IN (${ids.map(() => "?").join(",")}) ${cosplayWhere}
        ORDER BY p.nombre_personaje ASC, p.id_personaje ASC
      `).bind(...ids).all() : {results: []};

      const rows =
        (partialRes.results || []) as CharacterRow[];

      for (const row of rows) {
        if (selected.size >= MAX_RESULTS) break;

        const id = Number(row.id_personaje);

        if (!selected.has(id)) {
          selected.set(id, row);
        }
      }
    }

    /*
     * RESULTADOS
     *
     * Primero aparecen los resultados por
     * prefijo; después los complementarios.
     */

    const results = Array.from(selected.values())
      .slice(0, MAX_RESULTS)
      .map((row) => ({
        id: String(row.id_personaje),
        name: row.nombre_personaje,
        universe: row.nombre_universo || "",
        image: row.img_personaje || "",
        href:
          `/shop?personajeId=${encodeURIComponent(
            String(row.id_personaje)
          )}`,
      }));

    return jsonResponse({ results });
  } catch (error) {
    console.error("[buscar-personajes]", error);

    return jsonResponse(
      { error: "Error de búsqueda" },
      500
    );
  }
};
