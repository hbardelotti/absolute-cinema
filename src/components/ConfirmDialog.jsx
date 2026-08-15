import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { AlertTriangle, LogOut, Trash2, Edit3, Save } from 'lucide-react';

const iconMap = {
  remove: { icon: Trash2, color: 'text-rose-400', bg: 'bg-rose-500/15', ring: 'ring-rose-500/30' },
  edit: { icon: Edit3, color: 'text-amber-400', bg: 'bg-amber-500/15', ring: 'ring-amber-500/30' },
  save: { icon: Save, color: 'text-emerald-400', bg: 'bg-emerald-500/15', ring: 'ring-emerald-500/30' },
  logout: { icon: LogOut, color: 'text-slate-300', bg: 'bg-slate-500/15', ring: 'ring-slate-500/30' },
  default: { icon: AlertTriangle, color: 'text-amber-400', bg: 'bg-amber-500/15', ring: 'ring-amber-500/30' },
};

export default function ConfirmDialog({ open, title, message, confirmLabel = 'Confirmar', cancelLabel = 'Cancelar', onConfirm, onCancel, variant = 'default' }) {
  useEffect(() => {
    if (!open) return;
    const handleEsc = (e) => { if (e.key === 'Escape') onCancel(); };
    document.addEventListener('keydown', handleEsc);
    return () => document.removeEventListener('keydown', handleEsc);
  }, [open, onCancel]);

  if (!open) return null;

  const { icon: Icon, color, bg, ring } = iconMap[variant] || iconMap.default;

  const confirmBtnClass = variant === 'remove'
    ? 'bg-rose-600 hover:bg-rose-700 text-white'
    : variant === 'edit'
    ? 'bg-amber-600 hover:bg-amber-700 text-white'
    : variant === 'save'
    ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
    : variant === 'logout'
    ? 'bg-slate-600 hover:bg-slate-500 text-white'
    : 'bg-rose-600 hover:bg-rose-700 text-white';

  return createPortal(
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fade-in" onClick={onCancel}>
      <div
        className="bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl w-full max-w-sm p-6 animate-scale-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className={`mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full ring-1 ${ring} ${bg}`}>
          <Icon size={28} className={color} aria-hidden="true" />
        </div>

        <h3 className="text-lg font-bold text-white text-center mb-2">{title}</h3>
        <p className="text-slate-400 text-sm text-center mb-6">{message}</p>

        <div className="flex gap-3">
          <button
            onClick={onCancel}
            className="flex-1 bg-slate-700 hover:bg-slate-600 text-white py-2.5 rounded-xl font-semibold transition-all active:scale-95"
          >
            {cancelLabel}
          </button>
          <button
            onClick={onConfirm}
            className={`flex-1 py-2.5 rounded-xl font-semibold transition-all active:scale-95 ${confirmBtnClass}`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
