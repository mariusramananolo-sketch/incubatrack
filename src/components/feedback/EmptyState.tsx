import React from 'react';
import { FolderOpen } from 'lucide-react';

interface EmptyStateProps {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title,
  description,
  actionLabel,
  onAction,
}) => {
  return (
    <div className="flex flex-col items-center justify-center text-center py-12 px-6 border border-dashed border-[#D3D8DF] dark:border-[#3D434C] rounded bg-[#FFFFFF]/60 dark:bg-[#292D33]/40">
      <FolderOpen className="w-8 h-8 text-[#4B5563] dark:text-[#A5B4C5] mb-3" />
      <h3 className="text-base font-semibold font-display text-[#181C22] dark:text-[#F1F4F8]">
        {title}
      </h3>
      <p className="text-sm text-[#4B5563] dark:text-[#A5B4C5] max-w-md mt-1">
        {description}
      </p>
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="mt-4 px-4 py-2 text-sm font-medium rounded bg-[#426B78] text-white hover:bg-[#365863] transition-colors whitespace-nowrap shrink-0"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
};
