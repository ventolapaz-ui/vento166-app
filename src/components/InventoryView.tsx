import React, { useState } from 'react';
import { InventoryItem } from '../types';

interface InventoryViewProps {
  inventory: InventoryItem[];
  onQuickSell: (modelName: string, price: number) => void;
  onUpdateStock: (itemId: string, newStock: number) => void;
}

export const InventoryView: React.FC<InventoryViewProps> = ({
  inventory,
  onQuickSell,
  onUpdateStock,
}) => {
  const [filterCategory, setFilterCategory] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');

  const categories = Array.from(new Set(inventory.map((i) => i.category)));

  const filtered = inventory.filter((item) => {
    const matchesCategory = filterCategory === 'all' || item.category === filterCategory;
    const matchesStatus = filterStatus === 'all' || item.status === filterStatus;
    const matchesSearch =
      !searchTerm.trim() ||
      item.model.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.displacement.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.category.toLowerCase().includes(searchTerm.toLowerCase());

    return matchesCategory && matchesStatus && matchesSearch;
  });

  return (
    <div className="flex-1 overflow-y-auto p-6 md:p-8 space-y-6 bg-[#f9f9fb]">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl md:text-3xl font-black text-[#1a1c1d] tracking-tight">
            Inventario de Motocicletas
          </h2>
          <p className="text-[#717786] text-xs md:text-sm font-normal">
            Catálogo y disponibilidad en piso de exhibición para Vento 166 Los Reyes La Paz
          </p>
        </div>
      </div>

      {/* Filter Controls */}
      <div className="glass rounded-2xl p-4 border border-white/60 flex flex-wrap gap-3 items-center justify-between">
        <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
          <div className="relative flex-1 min-w-[200px]">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#717786] material-symbols-outlined text-sm">
              search
            </span>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Buscar por modelo o categoría..."
              className="w-full bg-white border border-[#c1c6d7] rounded-lg pl-9 pr-3 py-1.5 text-xs text-[#1a1c1d] focus:ring-2 focus:ring-[#0058bc]/20 outline-none"
            />
          </div>

          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="bg-white border border-[#c1c6d7] rounded-lg px-3 py-1.5 text-xs font-medium text-[#1a1c1d] outline-none"
          >
            <option value="all">Todas las Categorías</option>
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="bg-white border border-[#c1c6d7] rounded-lg px-3 py-1.5 text-xs font-medium text-[#1a1c1d] outline-none"
          >
            <option value="all">Todos los Estatus</option>
            <option value="In Stock">En Existencia</option>
            <option value="Low Stock">Pocas Unidades</option>
            <option value="Out of Stock">Agotado</option>
          </select>
        </div>
      </div>

      {/* Inventory Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-6">
        {filtered.map((item) => (
          <div
            key={item.id}
            className="glass rounded-2xl overflow-hidden border border-white/60 shadow-xs flex flex-col justify-between hover:translate-y-[-2px] transition-all group"
          >
            <div>
              {/* Motorcycle Banner */}
              <div className="relative h-44 bg-gradient-to-br from-gray-100 to-gray-200 overflow-hidden flex items-center justify-center">
                <img
                  src={item.image}
                  alt={item.model}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute top-3 right-3">
                  <span
                    className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold shadow-sm ${
                      item.status === 'In Stock'
                        ? 'bg-emerald-500 text-white'
                        : item.status === 'Low Stock'
                        ? 'bg-amber-500 text-white'
                        : 'bg-rose-500 text-white'
                    }`}
                  >
                    {item.status === 'In Stock'
                      ? 'En Existencia'
                      : item.status === 'Low Stock'
                      ? 'Pocas Unidades'
                      : 'Agotado'}{' '}
                    ({item.stock})
                  </span>
                </div>
                <div className="absolute bottom-3 left-3 bg-black/60 backdrop-blur-md px-2.5 py-1 rounded-lg text-white text-[10px] font-bold">
                  {item.displacement}
                </div>
              </div>

              {/* Specs & Pricing */}
              <div className="p-5 space-y-2">
                <span className="text-[10px] font-bold text-[#717786] uppercase tracking-wider">
                  {item.category}
                </span>
                <h3 className="text-base font-black text-[#1a1c1d] leading-snug">{item.model}</h3>

                <div className="flex justify-between items-baseline pt-2">
                  <span className="text-xs text-[#717786] font-medium">Precio de Lista</span>
                  <span className="text-xl font-black text-[#0058bc]">
                    ${item.price.toLocaleString('en-US')}
                  </span>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="p-5 pt-0 space-y-2">
              <div className="flex items-center justify-between text-xs bg-white/60 p-2 rounded-lg border border-black/5">
                <span className="text-[#717786]">Ajustar Stock:</span>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => onUpdateStock(item.id, Math.max(0, item.stock - 1))}
                    className="w-6 h-6 rounded bg-gray-200 hover:bg-gray-300 flex items-center justify-center text-xs font-bold text-[#1a1c1d] cursor-pointer"
                  >
                    -
                  </button>
                  <span className="font-bold w-4 text-center">{item.stock}</span>
                  <button
                    onClick={() => onUpdateStock(item.id, item.stock + 1)}
                    className="w-6 h-6 rounded bg-gray-200 hover:bg-gray-300 flex items-center justify-center text-xs font-bold text-[#1a1c1d] cursor-pointer"
                  >
                    +
                  </button>
                </div>
              </div>

              <button
                onClick={() => onQuickSell(item.model, item.price)}
                disabled={item.stock === 0}
                className={`w-full py-2.5 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  item.stock > 0
                    ? 'bg-[#0058bc] text-white hover:bg-[#0048a0] shadow-md shadow-[#0058bc]/20'
                    : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                }`}
              >
                <span className="material-symbols-outlined text-sm">shopping_cart</span>
                <span>Vender Este Modelo</span>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
