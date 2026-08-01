import React from 'react';
import { ActiveTab } from '../types';
import ventoLogo from '../assets/images/vento_gear_logo_1785545014217.jpg';

interface SidebarProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  onOpenModal: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab, onOpenModal }) => {
  return (
    <aside className="w-[260px] h-screen sticky top-0 left-0 bg-[#f9f9fb]/80 backdrop-blur-xl border-r border-white/40 flex flex-col py-6 gap-2 shadow-sm z-50 shrink-0">
      {/* macOS window controls */}
      <div className="px-6 mb-8 flex items-center gap-3">
        <div className="flex gap-1.5">
          <div className="w-3 h-3 rounded-full mac-btn-red shadow-inner"></div>
          <div className="w-3 h-3 rounded-full mac-btn-yellow shadow-inner"></div>
          <div className="w-3 h-3 rounded-full mac-btn-green shadow-inner"></div>
        </div>
      </div>

      {/* Brand logo & title */}
      <div className="px-6 mb-8">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-white border border-[#e1e3ea] shadow-sm flex items-center justify-center p-1 overflow-hidden shrink-0">
            <img
              src={ventoLogo}
              alt="Vento Logo"
              className="w-full h-full object-contain"
              referrerPolicy="no-referrer"
            />
          </div>
          <div>
            <h1 className="text-xl font-black text-[#1a1c1d] tracking-tight">VENTO 166</h1>
            <p className="text-[10px] text-[#717786] uppercase tracking-widest font-bold">Los Reyes La Paz</p>
          </div>
        </div>
      </div>

      {/* Navigation links */}
      <nav className="flex-1 px-2 space-y-1">
        <button
          onClick={() => setActiveTab('dashboard')}
          className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl mx-0 transition-all font-medium text-sm ${
            activeTab === 'dashboard'
              ? 'bg-[#0058bc] text-white shadow-md shadow-[#0058bc]/20'
              : 'text-[#414755] hover:bg-black/5 hover:text-[#1a1c1d]'
          }`}
        >
          <span className="material-symbols-outlined text-xl">dashboard</span>
          <span>Dashboard</span>
        </button>

        <button
          onClick={() => setActiveTab('sales')}
          className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl mx-0 transition-all font-medium text-sm ${
            activeTab === 'sales'
              ? 'bg-[#0058bc] text-white shadow-md shadow-[#0058bc]/20'
              : 'text-[#414755] hover:bg-black/5 hover:text-[#1a1c1d]'
          }`}
        >
          <span className="material-symbols-outlined text-xl">payments</span>
          <span>Ventas</span>
        </button>

        <button
          onClick={() => setActiveTab('reports')}
          className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl mx-0 transition-all font-medium text-sm ${
            activeTab === 'reports'
              ? 'bg-[#0058bc] text-white shadow-md shadow-[#0058bc]/20'
              : 'text-[#414755] hover:bg-black/5 hover:text-[#1a1c1d]'
          }`}
        >
          <span className="material-symbols-outlined text-xl">analytics</span>
          <span>Reportes</span>
        </button>

        <button
          onClick={() => setActiveTab('evaluation')}
          className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl mx-0 transition-all font-medium text-sm ${
            activeTab === 'evaluation'
              ? 'bg-[#0058bc] text-white shadow-md shadow-[#0058bc]/20'
              : 'text-[#414755] hover:bg-black/5 hover:text-[#1a1c1d]'
          }`}
        >
          <span className="material-symbols-outlined text-xl">badge</span>
          <span>Evaluación Vendedores</span>
        </button>

        <div className="pt-6 pb-2 px-6">
          <span className="text-[10px] font-bold text-[#717786] uppercase tracking-wider">Administración</span>
        </div>

        <button
          onClick={() => setActiveTab('settings')}
          className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl mx-0 transition-all font-medium text-sm ${
            activeTab === 'settings'
              ? 'bg-[#0058bc] text-white shadow-md shadow-[#0058bc]/20'
              : 'text-[#414755] hover:bg-black/5 hover:text-[#1a1c1d]'
          }`}
        >
          <span className="material-symbols-outlined text-xl">settings</span>
          <span>Configuración</span>
        </button>
      </nav>

      {/* Register Sale Primary Action Button */}
      <div className="px-4 mt-auto space-y-3">
        <button
          onClick={onOpenModal}
          className="w-full flex items-center justify-center gap-2 bg-[#0058bc] text-white py-3 rounded-xl font-bold shadow-lg shadow-[#0058bc]/20 hover:bg-[#0048a0] hover:scale-[1.02] active:scale-95 transition-all cursor-pointer"
        >
          <span className="material-symbols-outlined text-xl">add_circle</span>
          <span>Registrar Venta</span>
        </button>

        {/* Discreet Signature */}
        <div className="pt-1 text-center">
          <p className="text-[11px] text-[#717786]/80 font-medium tracking-tight hover:text-[#2563EB] transition-colors cursor-default select-none">
            Creado por <span className="font-bold text-[#414755]">Leonardo Castrejón</span>
          </p>
        </div>
      </div>
    </aside>
  );
};
