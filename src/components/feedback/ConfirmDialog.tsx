import React from 'react';
import { Modal } from './Modal';

interface ConfirmDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmLabel?: string;
  danger?: boolean;
}

export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  open,
  onClose,
  onConfirm,
  title,
  message,
  confirmLabel = 'Confirmer',
  danger = true,
}) => {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      maxWidthClass="max-w-md"
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium rounded border border-[#E2E5E9] dark:border-[#363C44] text-[#4B5563] dark:text-[#A5B4C5] hover:bg-[#F0F1F3] dark:hover:bg-[#17191D] transition-colors whitespace-nowrap shrink-0"
          >
            Annuler
          </button>
          <button
            type="button"
            onClick={() => {
              onConfirm();
              onClose();
            }}
            className={`px-4 py-2 text-sm font-medium rounded text-white transition-colors whitespace-nowrap shrink-0 ${
              danger
                ? 'bg-[#B96868] hover:bg-[#A35757]'
                : 'bg-[#426B78] hover:bg-[#365863]'
            }`}
          >
            {confirmLabel}
          </button>
        </>
      }
    >
      <p className="text-sm text-[#4B5563] dark:text-[#A5B4C5] leading-relaxed">
        {message}
      </p>
    </Modal>
  );
};
