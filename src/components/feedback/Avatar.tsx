import React, { useState } from 'react';
import { getInitials } from '../../utils/formatters';

interface AvatarProps {
  name: string;
  src?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg';
}

const SIZE_MAP = {
  xs: 'w-6 h-6 text-[10px]',
  sm: 'w-8 h-8 text-xs',
  md: 'w-10 h-10 text-sm',
  lg: 'w-14 h-14 text-base',
};

export const Avatar: React.FC<AvatarProps> = ({ name, src, size = 'sm' }) => {
  const [failed, setFailed] = useState(false);

  if (src && !failed) {
    return (
      <img
        src={src}
        alt={name}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={`${SIZE_MAP[size]} rounded object-cover border border-[#E2E5E9] dark:border-[#363C44] shrink-0 bg-[#F0F1F3] dark:bg-[#17191D]`}
      />
    );
  }

  return (
    <div
      aria-label={name}
      className={`${SIZE_MAP[size]} rounded shrink-0 flex items-center justify-center font-display font-semibold bg-[#426B78]/12 text-[#426B78] dark:bg-[#6F929C]/20 dark:text-[#A5B4C5] border border-[#426B78]/20 dark:border-[#6F929C]/30 select-none`}
    >
      {getInitials(name)}
    </div>
  );
};
