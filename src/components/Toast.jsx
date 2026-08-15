import React, { useEffect } from 'react';
import { Check, X, Trash2 } from 'lucide-react';

const variantStyles = {
  success: { bg: 'bg-emerald-500/15', border: 'border-emerald-500/30', text: 'text-emerald-400', icon: Check },
  remove: { bg: 'bg-rose-500/15', border: 'border-rose-500/30', text: 'text-rose-400', icon: Trash2 },
  info: { bg: 'bg-blue-500/15', border: 'border-blue-500/30', text: 'text-blue-400', icon: Check },
};

export default function Toast({ message, type = 'success', onClose, duration = 3000 }) {
  useEffect(() => {
    const timer = setTimeout(onClose, duration);
    return () => clearTimeout(timer);
  }, [onClose, duration]);

  const style = variantStyles[type] || variantStyles.success;
  const Icon = style.icon;

  return (
    <div className={`fixed bottom-6 left-1/2 z-[70] flex items-center gap-2 px-5 py-3 rounded-2xl border ${style.bg} ${style.border} ${style.text} text-sm font-semibold shadow-2xl shadow-black/40 animate-toast-in`} style={{ transform: 'translateX(-50%)' }}>
      <Icon size={16} aria-hidden="true" />
      <span>{message}</span>
      <button onClick={onClose} className="ml-2 opacity-60 hover:opacity-100 transition-opacity" aria-label="Fechar">
        <X size={14} />
      </button>
    </div>
  );
}
