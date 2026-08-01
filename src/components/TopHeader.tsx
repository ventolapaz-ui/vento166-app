import React from 'react';
import { AgencyConfig } from '../types';
import ventoLogo from '../assets/images/vento_gear_logo_1785545014217.jpg';

interface TopHeaderProps {
  agencyConfig: AgencyConfig;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  onOpenResetModal?: () => void;
}

export const TopHeader: React.FC<TopHeaderProps> = ({ agencyConfig, searchQuery, setSearchQuery, onOpenResetModal }) => {
  return (
    <header className="h-16 w-full sticky top-0 z-40 bg-[#f9f9fb]/80 backdrop-blur-md border-b border-white/20 shadow-xs flex justify-between items-center px-8 shrink-0">
      <div className="flex items-center gap-6">
        <div className="flex items-center gap-2.5 sm:border-r border-black/10 sm:pr-6">
          <div className="w-8 h-8 rounded-lg bg-white border border-[#e1e3ea] shadow-xs flex items-center justify-center p-0.5 overflow-hidden shrink-0">
            <img
              src={ventoLogo}
              alt="Vento Logo"
              className="w-full h-full object-contain"
              referrerPolicy="no-referrer"
            />
          </div>
          <span className="text-xs font-black text-[#1a1c1d] tracking-tight hidden md:inline">
            Agencia 166
          </span>
        </div>

        <div className="relative">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#717786] material-symbols-outlined text-sm">
            search
          </span>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar por cliente, modelo o folio..."
            className="bg-[#f3f3f5] border-none rounded-lg pl-9 pr-4 py-1.5 text-xs font-medium text-[#1a1c1d] w-56 sm:w-64 focus:ring-2 focus:ring-[#0058bc]/20 outline-none transition-all placeholder:text-[#717786]"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#717786] hover:text-[#1a1c1d] text-xs font-bold"
            >
              ×
            </button>
          )}
        </div>
      </div>

      <div className="flex items-center gap-3">
        {onOpenResetModal && (
          <button
            onClick={onOpenResetModal}
            title="Reiniciar Mes de Ventas (PIN de Seguridad)"
            className="p-2 rounded-xl text-[#717786] hover:text-rose-600 hover:bg-rose-50 border border-transparent hover:border-rose-200 transition-all cursor-pointer flex items-center justify-center gap-1 group"
          >
            <span className="material-symbols-outlined text-lg group-hover:rotate-12 transition-transform">lock_reset</span>
            <span className="text-[11px] font-bold hidden lg:inline">Reiniciar Mes</span>
          </button>
        )}

        <div className="text-right hidden sm:block">
          <p className="text-xs font-bold text-[#1a1c1d] leading-tight">{agencyConfig.managerName}</p>
          <p className="text-[11px] text-[#717786]">{agencyConfig.managerTitle}</p>
        </div>
        <img
          src={agencyConfig.managerAvatar}
          alt={agencyConfig.managerName}
          className="w-10 h-10 rounded-full border-2 border-white shadow-sm object-cover ring-1 ring-black/5"
        />
      </div>
    </header>
  );
};
