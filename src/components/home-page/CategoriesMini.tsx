import React from "react";

type CategoryItem = {
  meta: {
    id_personaje?: string | number;
    title: string;
    slug: string;
    gallery?: { url: string }[];
  };
  productsCount: number;
};

interface Props {
  data: CategoryItem[];
  cosplayOnly?: boolean;
};

/* 🔥 CARD PRO */
const CategoryCard: React.FC<{ item: CategoryItem; cosplayOnly?: boolean }> = ({ item, cosplayOnly = false }) => {
  const personajeId = item.meta?.id_personaje;

  const href =
    personajeId != null
      ? `/shop?personajeId=${encodeURIComponent(String(personajeId))}${cosplayOnly ? "&tipoProducto=cosplay" : ""}`
      : "/shop";

  const images = item.meta.gallery || [];

  const [current, setCurrent] = React.useState(0);
  const [prev, setPrev] = React.useState(0);
  const [paused, setPaused] = React.useState(false);

  React.useEffect(() => {
    if (images.length <= 1 || paused) return;

    const interval = setInterval(() => {
      setPrev(current);
      setCurrent((prevIndex) => (prevIndex + 1) % images.length);
    }, 2500);

    return () => clearInterval(interval);
  }, [images, paused, current]);

  return (
    <a
      href={href}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="group relative aspect-[3/4] flex items-end p-3 sm:p-4 overflow-hidden bg-zinc-900 rounded-xl border border-white/5 hover:border-red-500/60 hover:-translate-y-1 transition-all duration-500 shadow-xl"
    >
      {images?.[0]?.url && (
        <>
          {/* 🔻 imagen anterior */}
          <img
            src={images[prev]?.url}
            className="absolute inset-0 w-full h-full object-cover opacity-0 transition-opacity duration-700"
          />

          {/* 🔥 imagen activa */}
          <img
            src={images[current]?.url}
            alt={item.meta.title}
            className="absolute inset-0 w-full h-full object-cover opacity-100 transition-opacity duration-700 group-hover:scale-110 group-hover:opacity-60"
          />
        </>
      )}

      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/35 to-transparent pointer-events-none" />
      <div className="absolute inset-0 bg-black/15 opacity-0 group-hover:opacity-100 transition-opacity duration-500 z-10" />

      <div className="relative z-20 w-full transition-all duration-500 group-hover:translate-y-[-6px]">
        <div className="text-[12px] sm:text-[14px] md:text-[15px] font-black uppercase italic tracking-tight text-white leading-tight">
          {item.meta.title}
        </div>

        <div className="text-[9px] sm:text-[10px] uppercase opacity-75 font-bold text-zinc-300 mt-1">
          {item.productsCount} {cosplayOnly ? "Cosplay" : "Variante"}
          {item.productsCount !== 1 ? "s" : ""}
        </div>

        <div className="mt-3 opacity-0 group-hover:opacity-100 transition-all duration-500 translate-y-2 group-hover:translate-y-0">
          <span className="inline-flex items-center justify-center px-3 py-2 rounded-full bg-[#00eeff] text-black text-[9px] sm:text-[10px] font-black uppercase tracking-[0.18em] shadow-[0_0_20px_rgba(0,238,255,0.32)]">
            Ver modelos
          </span>
        </div>
      </div>
    </a>
  );
};

/* 🔥 LISTADO */
export const CategoriesMini: React.FC<Props> = ({ data, cosplayOnly = false }) => {
  return (
    <section className="px-4 sm:px-5">
      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-4 sm:gap-5">
        {data.map((item, index) => (
          <CategoryCard key={index} item={item} cosplayOnly={cosplayOnly} />
        ))}
      </div>
    </section>
  );
};