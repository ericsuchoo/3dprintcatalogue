import React from 'react';
import { useFavorites } from '../../context/FavoritesContext';

const Header: React.FC = () => {
    const { favCount } = useFavorites();

    return (
        <header className="fixed top-0 left-0 w-full z-50 text-white bg-black border-b border-white/10 backdrop-blur-md bg-opacity-90">
            <div className="container flex min-h-16 justify-between items-center gap-3 py-2 sm:py-4">
                <a href="/" className="inline-flex shrink-0 items-center gap-2 font-black text-[15px] sm:text-[20px] md:text-[24px] uppercase tracking-tighter italic">
                    <span>DCImpress <span className="text-red-500">3D</span> Store</span>
                    <img src="/images/home/logo-dc3.png" alt="" aria-hidden="true" width={32} height={32} className="h-6 w-6 shrink-0 object-contain sm:h-8 sm:w-8" />
                </a>
                
                <nav className="flex min-w-0 flex-1 justify-end gap-3 sm:gap-4 md:gap-7 items-center overflow-x-auto whitespace-nowrap scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                    {/* NUEVO ENLACE A LA PESTAÑA DE EXPLORAR GÉNEROS */}
                    <a href="/explorar" className="text-[10px] sm:text-[12px] md:text-[14px] text-white uppercase font-bold tracking-widest hover:text-red-500 transition-colors">
                        Ver + Personajes 
                    </a>

                    <a href="/cosplays" className="text-[10px] sm:text-[12px] md:text-[14px] text-[#00eeff] uppercase font-bold tracking-widest hover:text-white transition-colors">
                        Cosplays
                    </a>

                    <a href="/shop" className="text-[10px] sm:text-[12px] md:text-[14px] text-white uppercase font-bold tracking-widest hover:text-red-500 transition-colors">
                        Catalogo Completo
                    </a>
                    
                    {/* Contenedor relativo para posicionar el badge */}
                    <a href="/shop-2" className="inline-flex shrink-0 items-center gap-1.5 text-[10px] sm:text-[12px] md:text-[14px] text-white uppercase font-bold tracking-widest hover:text-red-500 transition-colors">
                        MIS Favoritos
                        {favCount > 0 && (
                            <span className="bg-red-600 text-white px-1.5 py-0.5 rounded-full text-[9px] font-black leading-none flex items-center justify-center min-w-[18px] h-[18px] border border-black">
                                {favCount}
                            </span>
                        )}
                    </a>
                </nav>
            </div>
        </header>
    );
};

export default Header;