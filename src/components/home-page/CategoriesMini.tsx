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
  const [paused, setPaused] = React.useState(false);
  const [visible, setVisible] = React.useState(false);
  const [failed, setFailed] = React.useState<string[]>([]);
  const cardRef = React.useRef<HTMLAnchorElement>(null);
  const valid = images.filter(x => !failed.includes(x.url));
  const active = valid[current % Math.max(1, valid.length)]?.url;
  React.useEffect(() => {setCurrent(0);setFailed([]);},[item.meta.id_personaje, images.map(x=>x.url).join("|")]);
  React.useEffect(() => {
    if (!cardRef.current || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry])=>setVisible(entry.isIntersecting), {threshold:0.1});
    observer.observe(cardRef.current); return ()=>observer.disconnect();
  }, []);
  React.useEffect(() => {
    if (valid.length <= 1 || paused || !visible || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const interval = window.setInterval(() => {if(!document.hidden)setCurrent(i=>(i+1)%valid.length);}, 3500);
    return () => window.clearInterval(interval);
  }, [valid.length, paused, visible]);

  return (
    <a
      ref={cardRef}
      href={href}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="group relative aspect-[3/4] flex items-end p-3 sm:p-4 overflow-hidden bg-zinc-900 rounded-xl border border-white/5 hover:border-red-500/60 hover:-translate-y-1 transition-all duration-500 shadow-xl"
    >
      {active ? <img src={active} loading="lazy" decoding="async" alt={item.meta.title}
          onError={()=>setFailed(old=>old.includes(active)?old:[...old,active])}
          className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110 group-hover:opacity-60" />
        : <div className="absolute inset-0 grid place-content-center text-center gap-2 bg-gradient-to-br from-[#232b36] via-zinc-900 to-black p-5"><span className="text-4xl font-black text-white/25">{item.meta.title.slice(0,2).toUpperCase()}</span><span className="text-xs text-zinc-400">{item.productsCount ? "Imágenes en preparación" : "Sin modelos todavía"}</span></div>}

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
          <CategoryCard key={item.meta.id_personaje ?? index} item={item} cosplayOnly={cosplayOnly} />
        ))}
      </div>
    </section>
  );
};