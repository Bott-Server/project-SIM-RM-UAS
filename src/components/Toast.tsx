import React from 'react';
import { AlertCircle, AlertTriangle, CheckCircle2, Info, X } from 'lucide-react';
import type { ToastMessage } from '../types';

interface ToastContainerProps {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}

export const ToastContainer: React.FC<ToastContainerProps> = ({ toasts, onDismiss }) => {
  if (toasts.length === 0) return null;

  return (
    <div className="no-print fixed right-4 bottom-4 z-[60] flex w-full max-w-sm flex-col gap-2.5 px-2 sm:px-0">
      {toasts.map((toast) => {
        const styles =
          toast.type === 'success'
            ? {
                bar: 'bg-[#1E8E49]',
                icon: <CheckCircle2 className="h-5 w-5 shrink-0 text-[#1E8E49]" />,
                ring: 'ring-emerald-200/90',
              }
            : toast.type === 'error'
              ? {
                  bar: 'bg-[#B81D24]',
                  icon: <AlertCircle className="h-5 w-5 shrink-0 text-[#B81D24]" />,
                  ring: 'ring-rose-200/90',
                }
              : toast.type === 'warning'
                ? {
                    bar: 'bg-[#E5B300]',
                    icon: <AlertTriangle className="h-5 w-5 shrink-0 text-[#B88B00]" />,
                    ring: 'ring-amber-200/90',
                  }
                : {
                    bar: 'bg-[#1D6FD6]',
                    icon: <Info className="h-5 w-5 shrink-0 text-[#1D6FD6]" />,
                    ring: 'ring-blue-200/90',
                  };

        return (
          <div
            key={toast.id}
            className={`relative flex items-start gap-3 overflow-hidden rounded-xl bg-white p-3.5 shadow-lg ring-1 animate-slide-in-right ${styles.ring}`}
            role="status"
          >
            <span className={`absolute top-0 bottom-0 left-0 w-1 ${styles.bar}`} />
            <div className="pl-1 pt-0.5">{styles.icon}</div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold text-[#0B2A5B]">{toast.title}</p>
              {toast.description && (
                <p className="mt-0.5 text-xs leading-relaxed text-slate-600">{toast.description}</p>
              )}
            </div>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              className="rounded-lg p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
              aria-label="Tutup notifikasi"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
