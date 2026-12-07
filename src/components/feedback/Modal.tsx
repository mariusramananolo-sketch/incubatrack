import React, { useEffect } from 'react';
import { X } from 'lucide-react';

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  maxWidthClass?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}

export const Modal: React.FC<ModalProps> = ({
  open,
  onClose,
  title,
  subtitle,
  maxWidthClass = 'max-w-2xl',
  children,
  footer,
}) => {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
    >
      <div className="fixed inset-0" onClick={onClose} aria-hidden="true" />
      <div
        className={`relative z-10 w-full ${maxWidthClass} max-h-[90vh] flex flex-col rounded bg-[#FFFFFF] dark:bg-[#292D33] border border-[#E2E5E9] dark:border-[#363C44] text-[#181C22] dark:text-[#F1F4F8] shadow-lg`}
      >
        <div className="flex items-start justify-between gap-4 px-6 py-4 border-b border-[#E2E5E9] dark:border-[#363C44]">
          <div>
            <h2 id="modal-title" className="text-lg font-semibold font-display">
              {title}
            </h2>
            {subtitle && (
              <p className="text-xs text-[#4B5563] dark:text-[#A5B4C5] mt-0.5">
                {subtitle}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer la fenêtre"
            className="p-1.5 rounded text-[#4B5563] dark:text-[#A5B4C5] hover:bg-[#F0F1F3] dark:hover:bg-[#17191D] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-6 overflow-y-auto flex-1">{children}</div>
        {footer && (
          <div className="px-6 py-4 border-t border-[#E2E5E9] dark:border-[#363C44] flex items-center justify-end gap-3 bg-[#F0F1F3]/50 dark:bg-[#17191D]/40">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
};

interface SidePanelProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}

export const SidePanel: React.FC<SidePanelProps> = ({
  open,
  onClose,
  title,
  subtitle,
  children,
}) => {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/40"
      role="dialog"
      aria-modal="true"
    >
      <div className="fixed inset-0" onClick={onClose} aria-hidden="true" />
      <aside className="relative z-10 w-full max-w-xl h-full flex flex-col bg-[#FFFFFF] dark:bg-[#292D33] border-l border-[#E2E5E9] dark:border-[#363C44] text-[#181C22] dark:text-[#F1F4F8] shadow-xl">
        <div className="flex items-start justify-between gap-4 px-6 py-4 border-b border-[#E2E5E9] dark:border-[#363C44]">
          <div>
            <h2 className="text-lg font-semibold font-display">{title}</h2>
            {subtitle && (
              <p className="text-xs text-[#4B5563] dark:text-[#A5B4C5] mt-0.5">
                {subtitle}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer le panneau latéral"
            className="p-1.5 rounded text-[#4B5563] dark:text-[#A5B4C5] hover:bg-[#F0F1F3] dark:hover:bg-[#17191D] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-6 overflow-y-auto flex-1">{children}</div>
      </aside>
    </div>
  );
};
