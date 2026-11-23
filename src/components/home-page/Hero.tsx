import React from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, EffectFade } from "swiper/modules";
import "swiper/css";
import "swiper/css/effect-fade";
import { CharacterSearchD1 } from "./CharacterSearchD1";

type MediaLike = { url?: string; src?: string };
type Props = { title: string; description: string; gallery: MediaLike[]; logo_dc3?: MediaLike };
const srcOf = (m?: MediaLike) => m?.url || m?.src || "";

export const HomeHero: React.FC<Props> = ({ title, description, gallery, logo_dc3 }) => {
  const slides = (gallery || []).filter((item) => Boolean(srcOf(item)));
  const logo = srcOf(logo_dc3);
  return (
    <section className="relative isolate min-h-[680px] lg:min-h-[730px] overflow-hidden bg-[#090a0e] text-white" aria-label="Presentación del catálogo">
      <div className="absolute inset-0 z-0">
        {slides.length > 0 ? (
          <Swiper modules={[Autoplay, EffectFade]} effect="fade" autoplay={{ delay: 6500, disableOnInteraction: false }} loop={slides.length > 1} className="h-full w-full">
            {slides.map((item, i) => (
              <SwiperSlide key={i}>
                <img src={srcOf(item)} alt={i === 0 ? title : `Figura destacada ${i + 1}`} className="h-full w-full object-cover object-center" loading={i === 0 ? "eager" : "lazy"} />
              </SwiperSlide>
            ))}
          </Swiper>
        ) : <div className="h-full w-full bg-gradient-to-br from-[#161b25] via-[#100d10] to-black" />}
      </div>
      <div className="absolute inset-0 z-10 bg-gradient-to-r from-black/90 via-black/60 to-black/15" />
      <div className="absolute inset-0 z-10 bg-gradient-to-t from-[#090a0e] via-transparent to-black/20" />
      <div className="relative z-20 mx-auto flex min-h-[680px] w-full max-w-[1540px] flex-col justify-center px-6 py-20 sm:px-10 lg:min-h-[730px] lg:px-16 xl:px-20">
        <div className="grid w-full items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.92fr)] lg:gap-12 xl:gap-20">
          <div className="min-w-0">
            <p className="mb-4 text-[11px] font-bold uppercase tracking-[0.35em] text-[#ff766a]">DCIMPRESS3D STORE / FIGURAS Y MODELOS 3D</p>
            <h1 className="max-w-[740px] text-5xl font-black uppercase leading-[0.98] tracking-[-0.045em] sm:text-6xl lg:text-[clamp(3.5rem,5.4vw,6.5rem)]">Personajes que <span className="text-[#ff5b4f]">cobran vida.</span></h1>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-white/75 sm:text-lg">{description || "Explora figuras, personajes y ediciones para tu próxima impresión 3D."}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href="/explorar" className="inline-flex min-h-12 items-center justify-center rounded-md bg-[#e94235] px-7 text-xs font-extrabold uppercase tracking-[0.12em] text-white transition hover:bg-[#ff6254] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white">Explorar personajes <span className="ml-3" aria-hidden="true">↗</span></a>
              <a href="/shop" className="inline-flex min-h-12 items-center justify-center rounded-md border border-white/35 bg-black/30 px-7 text-xs font-extrabold uppercase tracking-[0.12em] text-white backdrop-blur-sm transition hover:border-white hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white">Catálogo completo</a>
            </div>
          </div>
          <div className="min-w-0 lg:justify-self-stretch">
            <div className="rounded-[28px] border border-white/15 bg-[#0c1017]/85 p-4 shadow-[0_28px_85px_rgba(0,0,0,0.55)] backdrop-blur-xl sm:p-6 xl:p-7">
              {logo && <img src={logo} alt="Logo decorativo de DCIMPRESS3D" className="mx-auto mb-4 h-16 w-16 object-contain drop-shadow-xl sm:h-20 sm:w-20" />}
              <CharacterSearchD1 />
              <p className="mt-3 text-center text-xs text-white/50">Busca personajes y explora sus figuras, máscaras y accesorios.</p>
            </div>
          </div>
        </div>
        <div className="absolute bottom-4 left-6 flex items-center gap-3 text-[10px] font-bold uppercase tracking-[0.3em] text-white/55 sm:left-10 lg:left-16 xl:left-20"><span className="h-px w-9 bg-[#ff5b4f]" /> Descubre tu próxima figura</div>
      </div>
    </section>
  );
};
