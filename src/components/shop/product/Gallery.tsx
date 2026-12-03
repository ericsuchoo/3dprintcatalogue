import React, { useEffect, useMemo, useState, useRef } from "react";
import classNames from "classnames";
import { Swiper, SwiperSlide } from "swiper/react";
import type { Swiper as SwiperClass } from "swiper";
import { Navigation, Pagination, A11y } from "swiper/modules";

import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";

type EditionImage = {
  url: string;
  nivel?: string;
};

type EditionItem = {
  id_edicion?: number | string;
  nombre_edicion?: string;
  img?: string | null;
  images?: EditionImage[];
};

interface Props {
  gallery: EditionItem[];
  activeEdition: EditionItem | null;
  fallbackImage?: string | null;
}

export const Gallery: React.FC<Props> = ({
  gallery,
  activeEdition,
  fallbackImage,
}) => {
  const [mainSwiper, setMainSwiper] = useState<SwiperClass | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [displayEdition, setDisplayEdition] = useState<EditionItem | null>(null);

  const [nivelContenido, setNivelContenido] =
    useState<"safe" | "suggestive" | "nsfw">("safe");

  useEffect(() => {
    const update = () => {
      const stored = localStorage.getItem("contenido_nivel") as any;
      if (stored) setNivelContenido(stored);
    };

    update();
    window.addEventListener("contenido-change", update);
    return () => window.removeEventListener("contenido-change", update);
  }, []);

  const puedeVer = (img?: EditionImage) => {
    if (!img?.nivel) return true;
    if (nivelContenido === "nsfw") return true;
    if (nivelContenido === "suggestive") return img.nivel !== "nsfw";
    return img.nivel === "safe";
  };

  const editions = useMemo(() => (Array.isArray(gallery) ? gallery : []), [gallery]);
  const currentEdition = activeEdition || editions[0] || null;

  const getSlidesFromEdition = (edition: EditionItem | null): EditionImage[] => {
    const imgs = edition?.images || [];
    if (imgs.length) return imgs;

    if (edition?.img) return [{ url: edition.img }];
    if (fallbackImage) return [{ url: fallbackImage }];

    return [];
  };

  useEffect(() => {
    if (!currentEdition) return;

    const currentId = String(currentEdition?.id_edicion ?? "");
    const displayId = String(displayEdition?.id_edicion ?? "");

    if (displayEdition && currentId === displayId) return;

    setDisplayEdition(currentEdition);
    setActiveIndex(0);

    if (mainSwiper) {
      mainSwiper.slideTo(0);
    }
  }, [currentEdition, mainSwiper]);

  const displaySlides = useMemo(
    () => getSlidesFromEdition(displayEdition),
    [displayEdition, fallbackImage]
  );

  const swiperKey = String(displayEdition?.id_edicion ?? "default");

  const dialog = useRef<HTMLDialogElement>(null);
  const [viewerIndex, setViewerIndex] = useState<number | null>(null);
  const [zoom, setZoom] = useState(100);
  const viewport = useRef<HTMLDivElement>(null);
  const drag = useRef<{x:number;y:number;left:number;top:number} | null>(null);
  const viewerImage = viewerIndex === null ? undefined : displaySlides[viewerIndex];
  const allowed = !!viewerImage && puedeVer(viewerImage);
  const closeViewer = () => { dialog.current?.close(); setViewerIndex(null); };
  const choose = (index: number) => { setViewerIndex(index); setZoom(100); viewport.current?.scrollTo(0,0); };
  const move = (delta: number) => {
    if (viewerIndex !== null && displaySlides.length) choose((viewerIndex + delta + displaySlides.length) % displaySlides.length);
  };
  useEffect(() => { closeViewer(); }, [currentEdition, nivelContenido]);
  useEffect(() => {
    if (viewerIndex !== null && dialog.current && !dialog.current.open) dialog.current.showModal();
    if (viewerIndex === null) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = previous; };
  }, [viewerIndex]);

  return (
    <>
      <div className="w-full flex flex-col gap-3 bg-black items-center cinema-gallery">

        {/* ===================== */}
        {/* THUMBNAILS IZQUIERDA */}
        {/* ===================== */}
        {displaySlides.length > 1 && (
          <div className="flex flex-row gap-2 max-w-full w-fit order-2 overflow-x-auto custom-scroll px-2 py-2">

            {displaySlides.map((item, index) => {
              const isActive = index === activeIndex;

              return (
                <button
                  key={index}
                  onClick={() => {
                    setActiveIndex(index);
                    mainSwiper?.slideTo(index);
                  }}
                  className={classNames(
                    "relative w-16 sm:w-20 xl:w-24 shrink-0 aspect-[4/3] rounded-xl overflow-hidden border-2 transition",
                    isActive
                      ? "border-white"
                      : "opacity-40 hover:opacity-100"
                  )}
                >
                  <img
                    src={item.url}
                    loading={index === activeIndex ? "eager" : "lazy"}
                    decoding="async"
                    alt={`Perspectiva ${index+1}`}
                    className={classNames(
                      "w-full h-full object-cover",
                      !puedeVer(item) && "blur-md"
                    )}
                  />

                  {!puedeVer(item) && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/50 text-white text-xs">
                      {item.nivel === "nsfw" ? "🔞" : "⚠️"}
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        )}

        {/* ===================== */}
        {/* MAIN VIEWER */}
        {/* ===================== */}
        <div className="relative w-full max-w-none min-w-0 mx-auto bg-black rounded-[28px] overflow-hidden flex items-center justify-center order-1">

          <Swiper
            key={swiperKey}
            modules={[Navigation, Pagination, A11y]}
            onSwiper={setMainSwiper}
            onSlideChange={(swiper) => setActiveIndex(swiper.activeIndex)}
            navigation={displaySlides.length > 1}
            pagination={displaySlides.length > 1 ? { clickable: true } : false}
          >
            {displaySlides.map((item, index) => (
              <SwiperSlide key={index}>
                <div className="relative w-full h-[clamp(220px,48vh,620px)] lg:h-[clamp(260px,50vh,760px)] flex items-center justify-center overflow-hidden">

                  {/* BADGES */}
                  {index === 0 && (
                    <>
                      <div className="absolute top-4 left-4 z-20">
                        <span className="bg-black/80 text-white text-[10px] px-4 py-2 uppercase rounded-full">
                          {displayEdition?.nombre_edicion}
                        </span>
                      </div>

                      <div className="absolute top-4 right-4 z-20">
                        <span className="bg-black/80 text-white text-[10px] px-4 py-2 uppercase rounded-full">
                          ⚡ {displaySlides.length} PERSPECTIVA{displaySlides.length === 1 ? "" : "S"}
                        </span>
                      </div>
                    </>
                  )}

                  <img
                    src={item.url}
                    loading={index === activeIndex ? "eager" : "lazy"}
                    decoding="async"
                    alt={`Perspectiva ${index+1}`}
                    className={classNames(
                      "h-full w-full object-contain",
                      !puedeVer(item) && "blur-md"
                    )}
                  />

                  {puedeVer(item) && (
                    <button type="button" onClick={() => choose(index)} className="absolute bottom-8 right-4 z-20 rounded-full bg-zinc-900 border border-white/60 px-4 py-3 text-white text-sm font-semibold hover:bg-red-700" aria-label="Ampliar imagen">⤢ Ampliar imagen</button>
                  )}
                  {!puedeVer(item) && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/40 text-white">
                      {item.nivel === "nsfw"
                        ? "🔞 Contenido +18"
                        : "⚠️ Contenido sugestivo"}
                    </div>
                  )}
                </div>
              </SwiperSlide>
            ))}
          </Swiper>

        </div>
      </div>

      <dialog ref={dialog} aria-label="Visor de coleccionista" onClose={() => setViewerIndex(null)} onCancel={closeViewer}
        onKeyDown={(e) => { if (e.key === "ArrowLeft" || e.key === "ArrowRight") { e.preventDefault(); move(e.key === "ArrowLeft" ? -1 : 1); } }}
        className="fixed inset-0 m-auto w-[100vw] max-w-none h-[100dvh] max-h-none bg-[#08090b] text-white p-0 backdrop:bg-black">
        {viewerIndex !== null && <div className="flex flex-col h-full gap-2 p-3">
          <header className="flex items-center justify-between gap-3"><div><strong>VISOR DE COLECCIONISTA</strong><p className="text-xs text-gray-400">{displayEdition?.nombre_edicion} · {viewerIndex+1} / {displaySlides.length}</p></div><button autoFocus onClick={closeViewer} className="border rounded px-4 py-2" aria-label="Cerrar visor">✕ Cerrar</button></header>
          <div className="flex flex-1 min-h-0 items-stretch gap-2">
            {displaySlides.length > 1 && <button onClick={() => move(-1)} aria-label="Anterior" className="px-2 text-2xl">‹</button>}
            <div ref={viewport} className="flex-1 min-w-0 overflow-auto bg-black" style={{touchAction:"pan-x pan-y",cursor:zoom>100?"grab":"default"}}
              onPointerDown={e=>{if(zoom<=100 || e.pointerType!=="mouse")return; e.currentTarget.setPointerCapture(e.pointerId); drag.current={x:e.clientX,y:e.clientY,left:e.currentTarget.scrollLeft,top:e.currentTarget.scrollTop};}}
              onPointerMove={e=>{if(drag.current){e.currentTarget.scrollLeft=drag.current.left+drag.current.x-e.clientX;e.currentTarget.scrollTop=drag.current.top+drag.current.y-e.clientY;}}}
              onPointerUp={()=>{drag.current=null;}} onPointerCancel={()=>{drag.current=null;}}>
              {allowed ? <div style={{width:`${zoom}%`,height:`${zoom}%`}} className="flex items-center justify-center"><img draggable={false} src={viewerImage!.url} alt={`Perspectiva ${viewerIndex+1}`} className="w-full h-full object-contain" /></div> : <div className="h-full flex items-center justify-center">Contenido protegido. Cambia el nivel de contenido desde la ficha.</div>}
            </div>
            {displaySlides.length > 1 && <button onClick={() => move(1)} aria-label="Siguiente" className="px-2 text-2xl">›</button>}
          </div>
          <div className="flex justify-center items-center gap-4"><button disabled={!allowed} onClick={()=>setZoom(z=>Math.max(100,z-25))} aria-label="Reducir zoom">−</button><span>{zoom}%</span><button disabled={!allowed} onClick={()=>setZoom(z=>Math.min(300,z+25))} aria-label="Aumentar zoom">+</button><button onClick={()=>{setZoom(100);viewport.current?.scrollTo(0,0);}}>Restablecer</button></div>
          {displaySlides.length>1 && <div className="flex gap-2 overflow-x-auto shrink-0">{displaySlides.map((item,i)=><button key={i} onClick={()=>choose(i)} aria-label={`Perspectiva ${i+1}`} aria-current={i===viewerIndex} className={classNames("w-16 h-14 shrink-0 rounded border overflow-hidden",i===viewerIndex?"border-red-500":"border-gray-700")}>{puedeVer(item)?<img src={item.url} loading="lazy" decoding="async" alt="" className="w-full h-full object-cover"/>:<span>🔒</span>}</button>)}</div>}
        </div>}
      </dialog>

      {/* ===================== */}
      {/* SCROLL ESTILO LOCAL */}
      {/* ===================== */}
      <style>
        {`
          .cinema-gallery .swiper { width: 100%; min-width: 0; --swiper-navigation-color: #ffffff; --swiper-navigation-size: 26px; --swiper-pagination-color: #ef4444; }
          .cinema-gallery .swiper-button-prev, .cinema-gallery .swiper-button-next { background: rgba(0,0,0,.65); border-radius: 50%; width: 42px; height: 42px; }
          .custom-scroll {
            scrollbar-width: thin;
            scrollbar-color: rgba(255,255,255,0.15) transparent;
          }

          .custom-scroll::-webkit-scrollbar {
            width: 4px;
          }

          .custom-scroll::-webkit-scrollbar-track {
            background: transparent;
          }

          .custom-scroll::-webkit-scrollbar-thumb {
            background: rgba(255,255,255,0.15);
            border-radius: 999px;
            transition: all 0.3s ease;
          }

          .custom-scroll:hover::-webkit-scrollbar-thumb {
            background: rgba(255,255,255,0.35);
          }
        `}
      </style>
    </>
  );
};