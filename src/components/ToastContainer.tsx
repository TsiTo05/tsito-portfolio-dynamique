import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import { ToastMessage } from '../types/project';

interface ToastContainerProps {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}

export function ToastContainer({ toasts, onDismiss }: ToastContainerProps) {
  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed bottom-5 right-5 z-[60] flex flex-col gap-2.5 max-w-[360px] w-[calc(100vw-2.5rem)]"
    >
      {toasts.map((toast) => {
        const isError = toast.type === 'error';
        const isSuccess = toast.type === 'success';
        return (
          <div
            key={toast.id}
            role={isError ? 'alert' : 'status'}
            className={`flex items-start gap-3 px-4 py-3.5 rounded-xl bg-[#141414] border shadow-2xl text-[13px] leading-snug ${
              isError
                ? 'border-[#f04444]/60 text-[#ffd4d4]'
                : isSuccess
                  ? 'border-white/20 text-[#f5f5f5]'
                  : 'border-white/15 text-[#d4d4d4]'
            }`}
          >
            {isError ? (
              <AlertCircle
                className="w-4 h-4 text-[#f04444] shrink-0 mt-0.5"
                aria-hidden="true"
              />
            ) : isSuccess ? (
              <CheckCircle2
                className="w-4 h-4 text-[#f04444] shrink-0 mt-0.5"
                aria-hidden="true"
              />
            ) : (
              <Info
                className="w-4 h-4 text-[#a9a9a9] shrink-0 mt-0.5"
                aria-hidden="true"
              />
            )}
            <span className="flex-1">{toast.text}</span>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              aria-label="Fermer la notification"
              className="text-[#737373] hover:text-white transition-colors shrink-0 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
