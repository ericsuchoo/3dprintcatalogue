import { publicRead } from "../../../lib/public-read-cache";
import { measuredD1 } from "../../../lib/d1-metrics";

import type { APIRoute } from "astro";

export const prerender = false;

type EtiquetaRow = {
  id_etiqueta: number;
  nombre_etiqueta: string;
};

export const GET: APIRoute = async ({ locals, request }) => {
  const db = measuredD1((locals as any).runtime?.env?.DB, "src/pages/api/shop/etiquetas.ts");

  if (!db) {
    return new Response(
      JSON.stringify({ error: "DB no disponible" }),
      { status: 503 }
    );
  }

  try {
    const url = new URL(request.url);
    const clauses: string[] = [];
    const params: number[] = [];
    for (const [key, column] of [["personajeId", "id_personaje"], ["universoId", "id_universo"], ["proveedorId", "id_proveedor"]]) {
      const raw = url.searchParams.get(key);
      if (raw === null) continue;
      const id = Number(raw);
      if (!Number.isSafeInteger(id) || id <= 0) return new Response("Invalid filter", { status: 400 });
      clauses.push(`p.${column} = ?`); params.push(id);
    }
    const mode = url.searchParams.get("tipoProducto");
    if (mode === "cosplay" || mode === "figura") clauses.push(`NULLIF(TRIM(p.tipo_cosplay), '') IS ${mode === "cosplay" ? "NOT " : ""}NULL`);
    const where = clauses.length ? `WHERE ${clauses.join(" AND ")}` : "";
    const result = await publicRead<any>(url.origin, ["shop-tags-v5", where, params], () => db.prepare(`
      ${clauses.length ? `WITH eligible AS MATERIALIZED (SELECT p.id_producto, p.id_personaje FROM productos p ${where})` : ""}
      SELECT id_etiqueta, nombre_etiqueta FROM etiquetas
      ${clauses.length ? `WHERE id_etiqueta IN (
        SELECT pe.id_etiqueta FROM (SELECT DISTINCT id_personaje FROM eligible) e
        CROSS JOIN personajes_etiquetas pe ON pe.id_personaje = e.id_personaje
        UNION
        SELECT pe.id_etiqueta FROM eligible e
        CROSS JOIN productos_etiquetas pe ON pe.id_producto = e.id_producto
      )` : ""}
      ORDER BY nombre_etiqueta ASC, id_etiqueta ASC
    `).bind(...params).all());

    const etiquetas = (
      (result.results || []) as EtiquetaRow[]
    ).map((row) => ({
      id: String(row.id_etiqueta),
      name: row.nombre_etiqueta,
    }));

    return new Response(
      JSON.stringify({ results: etiquetas }),
      {
        status: 200,
        headers: {
          "Content-Type": "application/json; charset=utf-8",
          "Cache-Control": "public, max-age=60",
        },
      }
    );
  } catch (error) {
    console.error("[shop/etiquetas]", error);

    return new Response(
      JSON.stringify({ error: "Error al cargar etiquetas" }),
      { status: 500 }
    );
  }
};
