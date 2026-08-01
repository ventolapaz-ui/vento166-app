import React, { useState } from 'react';

interface ResetPinModalProps {
  isOpen: boolean;
  onClose: () => void;
  onResetConfirmed: () => void;
}

export const ResetPinModal: React.FC<ResetPinModalProps> = ({
  isOpen,
  onClose,
  onResetConfirmed,
}) => {
  const [pin, setPin] = useState(['', '', '', '']);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  if (!isOpen) return null;

  const handlePinChange = (index: number, value: string) => {
    if (!/^\d*$/.test(value)) return;

    setError('');
    const newPin = [...pin];
    newPin[index] = value.slice(-1);
    setPin(newPin);

    // Auto focus next input
    if (value && index < 3) {
      const nextInput = document.getElementById(`pin-input-${index + 1}`);
      nextInput?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !pin[index] && index > 0) {
      const prevInput = document.getElementById(`pin-input-${index - 1}`);
      prevInput?.focus();
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const fullPin = pin.join('');

    if (fullPin === '6908') {
      setSuccess(true);
      setError('');
      setTimeout(() => {
        onResetConfirmed();
        handleClose();
      }, 800);
    } else {
      setError('Código PIN incorrecto. Acceso denegado.');
      setPin(['', '', '', '']);
      const firstInput = document.getElementById('pin-input-0');
      firstInput?.focus();
    }
  };

  const handleClose = () => {
    setPin(['', '', '', '']);
    setError('');
    setSuccess(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-fadeIn">
      <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-gray-100 space-y-6">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 border border-rose-200 flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-xl">lock_reset</span>
            </div>
            <div>
              <h3 className="text-lg font-black text-[#1a1c1d] tracking-tight">
                Reiniciar Registro de Ventas
              </h3>
              <p className="text-xs text-[#717786]">
                Seguridad de nivel administrador
              </p>
            </div>
          </div>
          <button
            onClick={handleClose}
            className="text-[#717786] hover:text-[#1a1c1d] p-1 rounded-lg hover:bg-black/5 transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-lg">close</span>
          </button>
        </div>

        <div className="bg-amber-50 border border-amber-200/80 rounded-xl p-3.5 flex items-start gap-3">
          <span className="material-symbols-outlined text-amber-600 text-lg shrink-0 mt-0.5">
            warning
          </span>
          <p className="text-xs text-amber-900 leading-relaxed font-medium">
            Esta acción borrará todas las ventas acumuladas, eliminará la totalidad de las transacciones recientes, despejará el calendario de ventas y reiniciará todos los acumulados a $0 para iniciar un nuevo mes.
          </p>
        </div>

        <form onSubmit={handleFormSubmit} className="space-y-6">
          <div className="space-y-2 text-center">
            <label className="text-xs font-bold text-[#414755] uppercase tracking-wider block">
              Ingresa el PIN de Seguridad (4 dígitos)
            </label>
            <p className="text-[11px] text-[#717786]">
              Código de autorización requerido
            </p>

            <div className="flex justify-center gap-3 pt-2">
              {pin.map((digit, idx) => (
                <input
                  key={idx}
                  id={`pin-input-${idx}`}
                  type="password"
                  maxLength={1}
                  value={digit}
                  onChange={(e) => handlePinChange(idx, e.target.value)}
                  onKeyDown={(e) => handleKeyDown(idx, e)}
                  autoFocus={idx === 0}
                  className="w-12 h-14 text-center text-2xl font-black rounded-xl bg-[#f3f3f5] border-2 border-[#c1c6d7] focus:border-[#0058bc] focus:bg-white outline-none transition-all"
                />
              ))}
            </div>

            {error && (
              <p className="text-xs font-bold text-rose-600 pt-2 flex items-center justify-center gap-1">
                <span className="material-symbols-outlined text-sm">error</span>
                {error}
              </p>
            )}

            {success && (
              <p className="text-xs font-bold text-emerald-600 pt-2 flex items-center justify-center gap-1">
                <span className="material-symbols-outlined text-sm">check_circle</span>
                ¡PIN Autorizado! Reiniciando datos de ventas...
              </p>
            )}
          </div>

          {/* Keypad shortcut buttons for easy mobile/desktop access */}
          <div className="grid grid-cols-3 gap-2 max-w-[240px] mx-auto pt-1">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
              <button
                key={num}
                type="button"
                onClick={() => {
                  const emptyIdx = pin.findIndex((p) => p === '');
                  if (emptyIdx !== -1) {
                    handlePinChange(emptyIdx, num.toString());
                  }
                }}
                className="py-2.5 rounded-lg bg-[#f3f3f5] hover:bg-[#e8e8ea] text-[#1a1c1d] font-bold text-sm transition-colors cursor-pointer active:scale-95"
              >
                {num}
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                setPin(['', '', '', '']);
                setError('');
                const firstInput = document.getElementById('pin-input-0');
                firstInput?.focus();
              }}
              className="py-2.5 rounded-lg bg-gray-200 hover:bg-gray-300 text-[#414755] font-bold text-xs transition-colors cursor-pointer"
            >
              Borrar
            </button>
            <button
              type="button"
              onClick={() => {
                const emptyIdx = pin.findIndex((p) => p === '');
                if (emptyIdx !== -1) {
                  handlePinChange(emptyIdx, '0');
                }
              }}
              className="py-2.5 rounded-lg bg-[#f3f3f5] hover:bg-[#e8e8ea] text-[#1a1c1d] font-bold text-sm transition-colors cursor-pointer active:scale-95"
            >
              0
            </button>
            <button
              type="button"
              onClick={() => {
                const lastFilled = pin.reduce((acc, curr, i) => (curr !== '' ? i : acc), -1);
                if (lastFilled !== -1) {
                  const newPin = [...pin];
                  newPin[lastFilled] = '';
                  setPin(newPin);
                  document.getElementById(`pin-input-${lastFilled}`)?.focus();
                }
              }}
              className="py-2.5 rounded-lg bg-gray-200 hover:bg-gray-300 text-[#414755] font-bold text-xs transition-colors cursor-pointer flex items-center justify-center"
            >
              <span className="material-symbols-outlined text-sm">backspace</span>
            </button>
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={handleClose}
              className="flex-1 py-2.5 text-xs font-bold text-[#414755] bg-gray-100 hover:bg-gray-200 rounded-xl transition-colors cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={pin.join('').length < 4 || success}
              className={`flex-1 py-2.5 text-xs font-bold text-white rounded-xl transition-all cursor-pointer shadow-md ${
                pin.join('').length < 4 || success
                  ? 'bg-rose-300 cursor-not-allowed'
                  : 'bg-rose-600 hover:bg-rose-700 active:scale-95 shadow-rose-600/20'
              }`}
            >
              Confirmar Reinicio
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
