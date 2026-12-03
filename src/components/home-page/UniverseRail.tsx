import React, { useRef } from "react";
import { StoreImage } from "../StoreImage";

type UniverseCard = {
  id: string;
  title: string;
  imageUrl: string | null;
};

interface Props {
  items: UniverseCard[];
  activeUniversoId?: string | null;
  basePath?: string;
}

export const UniverseRail: React.FC<Props> = ({
  items,
  activeUniversoId = null,
  basePath = "/explorar",
}) => {
  const railRef = useRef<HTMLDivElement | null>(null);
  const buildHref = (universoId: string) => {
    const params = new URLSearchParams();
    params.set("universoId", universoId);
    return `${basePath}?${params.toString()}`;
  };

  if (!items?.length) return null;

  return (
    <>
      <style
        dangerouslySetInnerHTML={{
          __html: `
            .glass-scrollbar {
              scrollbar-width: thin;
              scrollbar-color: rgba(255,255,255,0.18) rgba(255,255,255,0.04);
            }

            .glass-scrollbar::-webkit-scrollbar {
              height: 10px;
            }

            .glass-scrollbar::-webkit-scrollbar-track {
              background: rgba(255,255,255,0.04);
              border-radius: 999px;
              backdrop-filter: blur(6px);
            }

            .glass-scrollbar::-webkit-scrollbar-thumb {
              background: linear-gradient(
                90deg,
                rgba(255,255,255,0.14),
                rgba(0,238,255,0.22),
                rgba(255,255,255,0.14)
              );
              border-radius: 999px;
              border: 1px solid rgba(255,255,255,0.08);
            }

            .glass-scrollbar::-webkit-scrollbar-thumb:hover {
              background: linear-gradient(
                90deg,
                rgba(255,255,255,0.18),
                rgba(0,238,255,0.32),
                rgba(255,255,255,0.18)
              );
            }
          `,
        }}
      />

      <section aria-label="Universos">
        <div className="flex justify-end gap-2 px-4">
          <button type="button" aria-label="Universos anteriores" className="rounded-full border border-white/20 px-3 py-1 hover:border-white/60" onClick={()=>railRef.current?.scrollBy({left:-Math.max(240,railRef.current.clientWidth*0.75),behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"})}>‹</button>
          <button type="button" aria-label="Siguientes universos" className="rounded-full border border-white/20 px-3 py-1 hover:border-white/60" onClick={()=>railRef.current?.scrollBy({left:Math.max(240,railRef.current.clientWidth*0.75),behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"})}>›</button>
        </div>
        <div
  ref={railRef}
  className="overflow-x-auto overflow-y-hidden pb-3 pt-3 glass-scrollbar"
>
          <div className="flex gap-5 min-w-max pr-2">
            {items.map((item, index) => {
              const isActive = String(activeUniversoId ?? "") === String(item.id);

              return (
                <a
                  key={`${item.id}-${index}`}
                  href={buildHref(item.id)}
                  className={[
                    "group relative min-w-[240px] md:min-w-[280px] h-[170px] md:h-[160px] rounded-2xl overflow-hidden border transition-all duration-500",
                    "hover:-translate-y-1 hover:shadow-[0_16px_34px_rgba(0,0,0,0.45)]",
                    isActive
                      ? "border-[#00eeff] shadow-[0_0_24px_rgba(0,238,255,0.20)]"
                      : "border-white/10 hover:border-[#00eeff]/60",
                  ].join(" ")}
                >
                  {item.imageUrl ? (
                    <StoreImage
                      src={item.imageUrl}
                      alt={item.title}
                      className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                      strategy="deferred"
                      onError={event=>{event.currentTarget.style.display="none";}}
                    />
                  ) : (
                    <div className="absolute inset-0 bg-[#111]" />
                  )}

                  <div className="absolute inset-0 bg-gradient-to-t from-black via-black/35 to-black/10" />
                  <div className="absolute inset-0 bg-gradient-to-r from-[#00eeff]/10 via-transparent to-red-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

                  <div className="relative z-10 h-full flex flex-col justify-end p-5">
                    <div className="mb-3">
                      <span
                        className={[
                          "inline-flex items-center rounded-full border px-3 py-1 text-[10px] font-black uppercase tracking-[0.22em]",
                          isActive
                            ? "border-[#00eeff]/70 text-[#00eeff] bg-[#00eeff]/10"
                            : "border-white/15 text-zinc-300 bg-black/30 backdrop-blur-sm",
                        ].join(" ")}
                      >
                        Universo
                      </span>
                    </div>

                    <h4 className="text-xl md:text-1xl font-black uppercase italic text-white tracking-tight leading-none drop-shadow-[0_2px_10px_rgba(0,0,0,0.45)]">
                      {item.title}
                    </h4>

                    <div className="mt-4 flex items-center justify-between">
                      <span className="text-[11px] uppercase tracking-[0.18em] text-zinc-300 font-black">
                        Ver personajes
                      </span>

                      <span
                        className={[
                          "inline-flex h-9 w-9 items-center justify-center rounded-full border transition-all duration-300",
                          isActive
                            ? "border-[#00eeff] text-[#00eeff] bg-[#00eeff]/10"
                            : "border-white/15 text-white/80 bg-black/30 backdrop-blur-sm group-hover:border-[#00eeff]/60 group-hover:text-[#00eeff]",
                        ].join(" ")}
                        aria-hidden="true"
                      >
                        →
                      </span>
                    </div>
                  </div>
                </a>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
};

export default UniverseRail;