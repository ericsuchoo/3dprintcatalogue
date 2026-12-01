import React, { useMemo, useState } from "react";
import classNames from "classnames";
import { useFavorites, matchesFavorite } from "../../../context/FavoritesContext";
import { ContentFilter } from "./ContentFilter"; // 🔥 NUEVO

type EditionItem = {
  id_edicion?: number | string;
  nombre_edicion?: string;
  img?: string | null;
  images?: { url: string; nivel?: string }[];
};

type ScaleItem = {
  id_escala?: number | string;
  nombre_escala?: string;
  descripcion?: string;
  disponible?: boolean;
};

interface Props {
  meta: any;
  orderedEditions?: EditionItem[];
  activeEdition: EditionItem | null;
  editionChange: (e: EditionItem) => void;
}

export const Details: React.FC<Props> = ({ meta, orderedEditions, activeEdition, editionChange }) => {
  const { favorites, toggleProductFavorite } = useFavorites();
  const [activeScale, setActiveScale] = useState<ScaleItem | null>(null);

  const favoriteId = meta?.slug || meta?.model_id || String(meta?.id_producto ?? "");
  const isFavorite = matchesFavorite(favorites, meta?.id_producto, favoriteId);

  const editions = useMemo<EditionItem[]>(() => {
    return orderedEditions ?? (Array.isArray(meta?.editions) ? meta.editions : []);
  }, [meta, orderedEditions]);

  const scales = useMemo<ScaleItem[]>(() => {
    return Array.isArray(meta?.scales) ? meta.scales : [];
  }, [meta]);

  // 🔥 DETECCIÓN (SOLO AÑADIDO)
  const hasSuggestive = editions.some((ed: any) =>
    ed.images?.some((img: any) => img.nivel === "suggestive")
  );

  const hasNSFW = editions.some((ed: any) =>
    ed.images?.some((img: any) => img.nivel === "nsfw")
  );

  const priceInfo = useMemo(() => {
    const rawPrice = meta?.price;
    const numericPrice =
      rawPrice === null || rawPrice === undefined || Number.isNaN(Number(rawPrice))
        ? null
        : Number(rawPrice);

    const mode =
      meta?.priceMode ??
      (numericPrice !== null && numericPrice > 0 ? "fixed" : "quote");

    if (mode === "quote" || numericPrice === null || numericPrice <= 0) {
      return {
        label: "Cotizar",
        isQuote: true,
        helper: "El precio final depende de escala, acabado y complejidad del modelo.",
      };
    }

    if (mode === "from") {
      return {
        label: `Desde $${numericPrice.toFixed(0)}`,
        isQuote: false,
        helper: "Precio base estimado. Puede variar según versión, escala y acabado.",
      };
    }

    return {
      label: `$${numericPrice.toFixed(0)}`,
      isQuote: false,
      helper: null,
    };
  }, [meta]);

  const activeScaleDescription =
    activeScale?.descripcion ||
    scales.find((s) => s.disponible)?.descripcion ||
    scales[0]?.descripcion ||
    "";

  return (
    <div
      className="grid grid-cols-1 lg:grid-cols-2 gap-6 xl:gap-10 relative p-4 sm:p-6 lg:p-8 xl:p-10 mt-0 w-full max-w-none border border-zinc-700/10 shadow-[0_10px_30px_rgba(0,0,0,0.18)]"
      style={{ background: "#14161c" }}
    >
      <section className="min-w-0" aria-label="Configuración del modelo">
        <p className="text-xs font-bold uppercase tracking-widest text-zinc-400 mb-4">Configuración del modelo</p>
      <div className="flex flex-col mb-6 sm:mb-7 lg:mb-5">
        <div className="flex items-center justify-between border-b border-zinc-700 pb-4 gap-3">
          <span className="text-[10px] sm:text-[13px] lg:text-[13px] font-medium text-white uppercase tracking-[0.18em]">
            Ref: {meta?.model_id || meta?.id_producto || "3D-DC"}
          </span>

          <span
            className={classNames(
              "whitespace-nowrap",
              priceInfo.isQuote
                ? "text-[16px] sm:text-[18px] lg:text-[18px] font-black uppercase tracking-[0.08em] text-[#00b7ff]"
                : "text-[18px] sm:text-[20px] lg:text-[20px] font-light text-white"
            )}
          >
            {priceInfo.label}
          </span>
        </div>

        {priceInfo.helper && (
          <div className="mt-3 text-[11px] sm:text-[13px] lg:text-[12px] text-zinc-400 italic leading-relaxed">
            {priceInfo.helper}
          </div>
        )}
      </div>

      {/* 🔥 VERSIONES */}
      <div className="mb-7 sm:mb-8 lg:mb-6">
        <p className="text-[11px] sm:text-[20px] lg:text-[14px] font-black uppercase tracking-[1.8px] mb-4 text-white">
          Versión del modelo
        </p>

        {/* 🔥 SOLO ESTO SE AGREGÓ */}
        {(hasSuggestive || hasNSFW) && (
          <div className="mb-3">
            <ContentFilter
              hasSuggestive={hasSuggestive}
              hasNSFW={hasNSFW}
            />
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {editions.length === 1 ? (
            <p className="text-zinc-300 text-sm">{editions[0]?.nombre_edicion || "Edición única"}</p>
          ) : editions.length ? (
            editions.map((e: EditionItem, i: number) => {
              const isActive =
                String(activeEdition?.id_edicion ?? activeEdition?.nombre_edicion ?? "") ===
                String(e?.id_edicion ?? e?.nombre_edicion ?? "");

              return (
                <button
                  key={`${e?.id_edicion ?? e?.nombre_edicion ?? i}-${i}`}
                  onClick={() => editionChange(e)}
                  className={classNames(
                    "relative flex items-center justify-between px-3 py-2.5 border text-[11px] sm:text-[14px] lg:text-[13px] transition-all duration-300 uppercase tracking-tight font-bold text-left",
                    isActive
                      ? "bg-[#20242c] text-white border-red-500 shadow-[0_0_10px_rgba(239,68,68,0.55)]"
                      : "border-zinc-700 bg-black text-white hover:bg-zinc-900"
                  )}
                >
                  {isActive && (
                    <div className="absolute left-0 top-0 h-full w-[3px] bg-red-500" />
                  )}

                  <span>{e?.nombre_edicion || `Edición ${i + 1}`}</span>

                  {isActive && (
                    <div className="w-1.5 h-1.5 bg-red-500 rounded-full animate-pulse shrink-0" />
                  )}
                </button>
              );
            })
          ) : (
            <div className="text-[11px] sm:text-[11px] lg:text-[12px] text-zinc-400 italic">
              Sin ediciones registradas
            </div>
          )}
        </div>
      </div>

      {scales.length > 0 && (
        <div className="mb-8 sm:mb-9 lg:mb-7">
          <p className="text-[11px] sm:text-[14px] lg:text-[13px] font-black uppercase tracking-[1.8px] mb-4 text-white">
            Escala disponible
          </p>

          {activeScaleDescription && (
            <div className="text-[12px] sm:text-[14px] lg:text-[12px] italic text-zinc-300 leading-relaxed mb-5 whitespace-pre-line">
              {activeScaleDescription}
            </div>
          )}

          <div className="flex flex-wrap gap-2.5 lg:gap-2">
            {scales.map((scale: ScaleItem, index: number) => {
              const isActive =
                String(activeScale?.id_escala ?? "") === String(scale?.id_escala ?? "");

              return (
                <button
                  key={`${scale?.id_escala ?? scale?.nombre_escala ?? index}-${index}`}
                  onClick={() => setActiveScale(scale)}
                  className={classNames(
                    "min-w-[44px] sm:min-w-[42px] lg:min-w-[46px] px-2.5 py-2.5 border text-[10px] sm:text-[14px] lg:text-[13px] font-bold uppercase leading-none transition-all duration-300",
                    !scale?.disponible
                      ? "opacity-25 cursor-not-allowed border-zinc-300 bg-[#20242c] text-zinc-400"
                      : isActive
                        ? "bg-[#20242c] text-white border-red-500 shadow-[0_0_10px_rgba(239,68,68,0.55)]"
                        : "bg-black text-white border-zinc-700 hover:bg-zinc-900"
                  )}
                  disabled={!scale?.disponible}
                >
                  {scale?.nombre_escala || "N/A"}
                </button>
              );
            })}
          </div>
        </div>
      )}

      <div className="flex flex-col gap-2 mb-5 sm:mb-6 lg:mb-6">
        <button
          onClick={() => toggleProductFavorite(meta?.id_producto, favoriteId)}
          className={classNames(
            "w-full py-3.5 lg:py-3 font-bold uppercase text-[10px] sm:text-[14px] lg:text-[13px] tracking-[2px] border transition-colors",
            isFavorite
              ? "bg-red-500 border-red-500 text-white"
              : "border-zinc-700 text-white hover:bg-black hover:text-white"
          )}
        >
          {isFavorite ? "En Favoritos" : "Añadir a Favoritos"}
        </button>
      </div>

      </section>
      <section className="min-w-0 border-t lg:border-t-0 lg:border-l border-zinc-700 pt-5 lg:pt-0 lg:pl-8" aria-label="Información de la pieza">
        <p className="text-xs font-bold uppercase tracking-widest text-zinc-400 mb-3">Información de la pieza</p>
        <h2 className="text-xl font-bold text-white mb-5">Detalles del modelo</h2>
        {meta?.aspectos_variables ? (
          <div className="mb-5 rounded-sm border-l-4 border-red-500 bg-[#301c20] px-3 py-3.5 shadow-sm">
            <div className="text-[12px] sm:text-[14px] lg:text-[14px] italic leading-relaxed tracking-tight text-white">
              <span className="font-extrabold uppercase text-red-600 tracking-[0.04em]">
                Piezas alternas:
              </span>{" "}
              <span className="font-semibold">{meta.aspectos_variables}</span>
            </div>
          </div>
        ) : null}

        <div className="text-zinc-200 font-sans text-sm sm:text-base leading-relaxed whitespace-pre-line break-words">
          {meta?.description || meta?.descripcion || "Sin descripción por el momento."}
        </div>

        {meta?.disclaimer ? (
          <div className="mt-6 border-t border-zinc-700 pt-4">
            <p className="text-xs font-bold uppercase tracking-widest text-zinc-400">Créditos y licencia comercial</p>
          <div className="text-zinc-400 font-sans text-xs sm:text-sm leading-relaxed whitespace-pre-line break-words mt-3">
            {meta.disclaimer}
          </div>
          </div>
        ) : null}
      </section>
    </div>
  );
};