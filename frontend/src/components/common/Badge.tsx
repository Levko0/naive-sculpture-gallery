import React from 'react';
import { SculptureStatus } from '../../types';
import { useLanguage } from '../../context/LanguageContext';
import { CollectionType } from '../../utils/collectionType';

interface BadgeProps {
  status: SculptureStatus;
  collectionType?: CollectionType;
  size?: 'sm' | 'md';
}

export const StatusBadge: React.FC<BadgeProps> = ({ status, collectionType, size = 'md' }) => {
  const { t } = useLanguage();

  const sizeClasses = size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-2.5 py-1 text-xs';

  if (status === 'AVAILABLE') {
    return (
      <span
        className={`inline-flex items-center font-medium rounded-full bg-badge-greenBg text-badge-green border border-[#D5E6D8] tracking-wide ${sizeClasses}`}
      >
        <span className="w-1.5 h-1.5 rounded-full bg-badge-green mr-1.5 animate-pulse" />
        {t.sculpture.available}
      </span>
    );
  }

  if (status === 'RESERVED') {
    return (
      <span
        className={`inline-flex items-center font-medium rounded-full bg-badge-ochreBg text-badge-ochre border border-[#F3E3CD] tracking-wide ${sizeClasses}`}
      >
        <span className="w-1.5 h-1.5 rounded-full bg-badge-ochre mr-1.5" />
        {t.sculpture.reserved}
      </span>
    );
  }

  // SOLD -> Museum or Private Collection
  if (collectionType === 'MUSEUM') {
    return (
      <span
        className={`inline-flex items-center font-medium rounded-full bg-[#EEF0F4] text-[#3B4658] border border-[#D4DAE4] tracking-wide ${sizeClasses}`}
      >
        <span className="w-1.5 h-1.5 rounded-full bg-[#3B4658] mr-1.5" />
        {t.sculpture.museumCollection}
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-center font-medium rounded-full bg-badge-soldBg text-badge-sold border border-[#E4DFDF] tracking-wide ${sizeClasses}`}
    >
      <span className="w-1.5 h-1.5 rounded-full bg-badge-sold mr-1.5" />
      {t.sculpture.privateCollection}
    </span>
  );
};
