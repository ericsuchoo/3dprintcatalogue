import React, { useMemo, useState } from "react";
import classNames from "classnames";
import { useFavorites } from "../../../context/FavoritesContext";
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
  activeEdition: EditionItem | null;
  editionChange: (e: EditionItem) => void;
}

export const Details: React.FC<Props> = ({ meta, activeEdition, editionChange }) => {
  const { favorites, toggleFavorite } = useFavorites();
  const [activeScale, setActiveScale] = useState<ScaleItem | null>(null);

  const favoriteId = meta?.model_id || meta?.slug || String(meta?.id_producto ?? "");
  const isFavorite = favorites.includes(favoriteId);

  const editions = useMemo<EditionItem[]>(() => {
    return Array.isArray(meta?.editions) ? meta.editions : [];
  }, [meta]);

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
      className="flex flex-col relative p-3 sm:p-4 lg:p-6 xl:p-8 mt-0 w-full max-w-none border border-zinc-700/10 shadow-[0_10px_30px_rgba(0,0,0,0.18)]"
      style={{ background: "#14161c" }}
    >
      <div className="flex flex-col mb-6 sm:mb-7 lg:mb-5">
        <h1
          className="text-[24px] sm:text-[34px] lg:text-[28px] font-bold tracking-tighter leading-tight text-white mb-4 uppercase
          "
          style={{
            textAlign: "center",
            fontFamily: "Voga-Medium, sans-serif",
            background: "#14161c",
          }}
        >
          <span className="block w-full px-3 py-2.5 border-2 border-red-500 bg-[#20242c] text-white shadow-[0_0_8px_rgba(239,68,68,0.35)]">
            {meta?.title || meta?.nombre_producto || "Producto"}
          </span>
        </h1>

        <div className="flex items-center justify-between border-b border-zinc-700 pb-4 gap-3">
          <span className="text-[10px] sm:text-[18px] lg:text-[10px] font-medium text-white uppercase tracking-[0.18em]">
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

        <div className="grid grid-cols-1 gap-3 lg:gap-2">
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
                    "relative flex items-center justify-between px-3 py-2.5 border text-[11px] sm:text-[14px] lg:text-[11px] transition-all duration-300 uppercase tracking-tight font-bold text-left",
                    isActive
                      ? "bg-[#20242c] text-white border-red-500 shadow-[0_0_10px_rgba(239,68,68,0.55)] scale-[1.02]"
                      : "border-zinc-700 bg-black text-white hover:bg-zinc-900"
                  )}
                >
                  {isActive && (
                    <div className="absolute left-0 top-0 h-full w-[3px] bg-[#301c20]0" />
                  )}

                  <span>{e?.nombre_edicion || `Edición ${i + 1}`}</span>

                  {isActive && (
                    <div className="w-1.5 h-1.5 bg-[#301c20]0 rounded-full animate-pulse shrink-0" />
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
          <p className="text-[11px] sm:text-[14px] lg:text-[10px] font-black uppercase tracking-[1.8px] mb-4 text-white">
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
                    "min-w-[44px] sm:min-w-[42px] lg:min-w-[46px] px-2.5 py-2.5 border text-[10px] sm:text-[14px] lg:text-[10px] font-bold uppercase leading-none transition-all duration-300",
                    !scale?.disponible
                      ? "opacity-25 cursor-not-allowed border-zinc-300 bg-[#20242c] text-zinc-400"
                      : isActive
                        ? "bg-[#20242c] text-white border-red-500 shadow-[0_0_10px_rgba(239,68,68,0.55)] scale-[1.02]"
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
          onClick={() => toggleFavorite(favoriteId)}
          className={classNames(
            "w-full py-3.5 lg:py-3 font-bold uppercase text-[10px] sm:text-[14px] lg:text-[10px] tracking-[2px] border transition-colors",
            isFavorite
              ? "bg-[#301c20]0 border-red-500 text-white"
              : "border-zinc-700 text-white hover:bg-black hover:text-white"
          )}
        >
          {isFavorite ? "En Favoritos" : "Añadir a Favoritos"}
        </button>
      </div>

      <div className="border-t border-zinc-700 mt-4 pt-3">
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

        <div className="text-white font-sans italic text-[12px] sm:text-[14px] lg:text-[13px] leading-relaxed tracking-tight whitespace-pre-line">
          {meta?.description || meta?.descripcion || "Sin descripción por el momento."}
        </div>

        {meta?.disclaimer ? (
          <div className="text-zinc-400 font-sans italic text-[10px] sm:text-[16px] lg:text-[10px] leading-relaxed tracking-tight whitespace-pre-line mt-5">
            {meta.disclaimer}
          </div>
        ) : null}
      </div>
    </div>
  );
};