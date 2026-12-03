import React, { useEffect, useMemo, useState } from "react";
import { Gallery } from "./Gallery";
import { Details } from "./Details";
import { ProductCardD1 as ProductCard } from "../../ProductCardD1";

interface Props {
  data: any;
}

export const Main: React.FC<Props> = ({ data }) => {
  const meta = data?.meta || {};

  const editions = useMemo(() => {
    const source = Array.isArray(meta?.editions) ? meta.editions : [];
    const priority = (edition: any) => {
      const name = String(edition?.nombre_edicion ?? "")
        .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
        .toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
      if (Number(edition?.id_edicion) === 1 || /\bcoleccionista base\b/.test(name)) return 0;
      if (/\b(bust|busto)\b/.test(name)) return 2;
      return 1;
    };
    return [...source].sort((a, b) => priority(a) - priority(b));
  }, [meta?.editions]);

  const [activeEdition, setActiveEdition] = useState<any>(editions[0] || null);

  useEffect(() => {
    setActiveEdition(editions[0] || null);
  }, [editions]);

  const otherProducts = Array.isArray(data?.otherProducts) ? data.otherProducts : [];

  return (
    <div className="w-[96%] max-w-[2400px] mx-auto bg-[#090a0e] px-0 sm:px-0 md:px-6 pt-16 md:pt-20 lg:pt-20 pb-12">
      {meta.cosplayScope && (
        <a href="/cosplays" className="mb-5 ml-4 md:ml-0 inline-flex items-center rounded-full border border-[#00eeff]/40 px-4 py-2 text-xs font-bold uppercase tracking-widest text-[#00eeff] transition hover:bg-[#00eeff]/10">
          ← Volver a Cosplays
        </a>
      )}

      <header className="px-4 md:px-0 mb-3 md:mb-4 border-l-4 border-red-500 pl-4 md:pl-5">
        <p className="text-xs tracking-[0.22em] uppercase text-zinc-400 mb-2">DCIMPRESS3D / Colección</p>
        <h1 className="text-2xl sm:text-4xl font-black uppercase tracking-tight text-white leading-tight">{meta.title || meta.nombre_producto || "Producto"}</h1>
        {meta.subtitle && <p className="mt-2 text-base sm:text-xl text-zinc-300">{meta.subtitle}</p>}
      </header>
      <div className="grid grid-cols-1 min-w-0 gap-4 sm:gap-5 xl:gap-8 items-start">

        <Gallery
          gallery={editions}
          activeEdition={activeEdition}
          fallbackImage={meta?.cover?.url || null}
        />

        <div className="w-full">
          <Details
            meta={meta}
            orderedEditions={editions}
            activeEdition={activeEdition}
            editionChange={setActiveEdition}
          />
        </div>

      </div>

      {otherProducts.length > 0 && (
        <div className="mt-14 sm:mt-16 px-4 sm:px-4 md:px-0">
          <div className="bg-red-500 text-white font-black italic text-lg sm:text-xl px-4 py-2 uppercase tracking-tight">
            Otras opciones gloriosas
          </div>

          <div className="grid grid-cols-2 gap-4 sm:gap-6 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 mt-5 sm:mt-6">
            {otherProducts.map((product: any, index: number) => (
              <ProductCard key={product.slug ?? index} card={product} cosplayOnly={Boolean(meta.cosplayScope)} />
            ))}
          </div>
        </div>
      )}

    </div>
  );
};