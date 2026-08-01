import React, { useState } from 'react';
import { Advisor, Transaction } from '../types';
import { paymentMethods, ventoModelsByCategory } from '../data/ventoCatalog';

interface RegisterSaleModalProps {
  isOpen: boolean;
  onClose: () => void;
  advisors: Advisor[];
  onRegisterSale: (tx: Omit<Transaction, 'id' | 'date'>) => void;
}

export const RegisterSaleModal: React.FC<RegisterSaleModalProps> = ({
  isOpen,
  onClose,
  advisors,
  onRegisterSale,
}) => {
  const [advisorId, setAdvisorId] = useState(advisors[0]?.id || 'adv-1');
  const [model, setModel] = useState('Vento Alpina 300');
  const [amount, setAmount] = useState('52990');
  const [method, setMethod] = useState('TDD (Débito)');
  const [membretadaNumber, setMembretadaNumber] = useState('');
  const [invoiceNumber, setInvoiceNumber] = useState('');
  const [customerName, setCustomerName] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const selectedAdv = advisors.find((a) => a.id === advisorId) || advisors[0];
    const parsedAmount = parseFloat(amount) || 0;

    onRegisterSale({
      advisorId: selectedAdv.id,
      advisorName: selectedAdv.shortName,
      model: model.trim() || 'Vento Alpina 300',
      amount: parsedAmount,
      method,
      status: {
        membretada: true,
        invoice: true,
      },
      membretadaNumber: membretadaNumber.trim(),
      invoiceNumber: invoiceNumber.trim(),
      customerName: customerName.trim() || undefined,
    });

    setMembretadaNumber('');
    setInvoiceNumber('');
    setCustomerName('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="glass w-full max-w-xl rounded-2xl shadow-2xl overflow-hidden border border-white/60 bg-white/90 transform transition-all scale-100">
        {/* Modal Header */}
        <div className="px-6 py-4 bg-white/50 border-b border-black/5 flex items-center justify-between">
          <div className="flex gap-1.5">
            <button
              onClick={onClose}
              type="button"
              className="w-3 h-3 rounded-full mac-btn-red hover:opacity-80 transition-opacity cursor-pointer"
              title="Close"
            />
            <div className="w-3 h-3 rounded-full mac-btn-yellow opacity-40"></div>
            <div className="w-3 h-3 rounded-full mac-btn-green opacity-40"></div>
          </div>
          <h3 className="font-bold text-sm text-[#1a1c1d]">Registrar Nueva Venta</h3>
          <div className="w-12"></div>
        </div>

        {/* Modal Body */}
        <form onSubmit={handleSubmit}>
          <div className="p-8 space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-[#717786] uppercase ml-1">Asesor</label>
                <select
                  value={advisorId}
                  onChange={(e) => setAdvisorId(e.target.value)}
                  className="w-full bg-white border border-[#c1c6d7] rounded-lg px-3 py-2 text-sm text-[#1a1c1d] focus:ring-2 focus:ring-[#0058bc]/20 outline-none"
                >
                  {advisors.map((adv) => (
                    <option key={adv.id} value={adv.id}>
                      {adv.shortName} ({adv.name})
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-bold text-[#717786] uppercase ml-1">Modelo Vento (2026-2027)</label>
                <select
                  value={model}
                  onChange={(e) => setModel(e.target.value)}
                  className="w-full bg-white border border-[#c1c6d7] rounded-lg px-3 py-2 text-sm text-[#1a1c1d] focus:ring-2 focus:ring-[#0058bc]/20 outline-none"
                  required
                >
                  {ventoModelsByCategory.map((catGroup) => (
                    <optgroup key={catGroup.category} label={catGroup.category}>
                      {catGroup.models.map((m) => (
                        <option key={m} value={`Vento ${m}`}>
                          {m}
                        </option>
                      ))}
                    </optgroup>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-bold text-[#717786] uppercase ml-1">Monto ($)</label>
                <input
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="0.00"
                  step="0.01"
                  className="w-full bg-white border border-[#c1c6d7] rounded-lg px-3 py-2 text-sm text-[#1a1c1d] focus:ring-2 focus:ring-[#0058bc]/20 outline-none"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-bold text-[#717786] uppercase ml-1">Método de Pago</label>
                <select
                  value={method}
                  onChange={(e) => setMethod(e.target.value)}
                  className="w-full bg-white border border-[#c1c6d7] rounded-lg px-3 py-2 text-sm text-[#1a1c1d] focus:ring-2 focus:ring-[#0058bc]/20 outline-none"
                >
                  {paymentMethods.map((pm) => (
                    <option key={pm} value={pm}>
                      {pm}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-[#717786] uppercase ml-1">
                  Número de Membretada <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={membretadaNumber}
                  onChange={(e) => setMembretadaNumber(e.target.value)}
                  placeholder="Escribe el número de membretada..."
                  className="w-full bg-white border border-[#c1c6d7] rounded-lg px-3 py-2 text-sm text-[#1a1c1d] focus:ring-2 focus:ring-[#0058bc]/20 outline-none"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-bold text-[#717786] uppercase ml-1">
                  Número de Factura <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={invoiceNumber}
                  onChange={(e) => setInvoiceNumber(e.target.value)}
                  placeholder="Escribe el número de factura..."
                  className="w-full bg-white border border-[#c1c6d7] rounded-lg px-3 py-2 text-sm text-[#1a1c1d] focus:ring-2 focus:ring-[#0058bc]/20 outline-none"
                  required
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-bold text-[#717786] uppercase ml-1">
                Nombre del Cliente <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Escribe el nombre completo del cliente..."
                className="w-full bg-white border border-[#c1c6d7] rounded-lg px-3 py-2 text-sm text-[#1a1c1d] focus:ring-2 focus:ring-[#0058bc]/20 outline-none"
                required
              />
            </div>
          </div>

          {/* Modal Footer */}
          <div className="px-8 py-6 bg-gray-50/80 flex justify-end gap-3 border-t border-black/5">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2 text-sm font-bold text-[#414755] hover:bg-black/5 rounded-lg transition-colors cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-6 py-2 text-sm font-bold bg-[#0058bc] text-white rounded-lg shadow-lg shadow-[#0058bc]/20 hover:bg-[#0048a0] hover:scale-[1.02] active:scale-95 transition-all cursor-pointer"
            >
              Guardar Venta
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
