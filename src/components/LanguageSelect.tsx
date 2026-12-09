import React from 'react';
import { LANGUAGES, REGION_GROUPS } from '../data/languages';

interface LanguageSelectProps {
  id: string;
  value: string;
  onChange: (langCode: string) => void;
  ariaLabel?: string;
  className?: string;
}

export const LanguageSelect: React.FC<LanguageSelectProps> = ({
  id,
  value,
  onChange,
  ariaLabel,
  className = '',
}) => {
  return (
    <select
      id={id}
      aria-label={ariaLabel}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className={className}
    >
      {REGION_GROUPS.map((group) => {
        const groupLangs = LANGUAGES.filter((l) => l.regionGroup === group);
        if (groupLangs.length === 0) return null;
        return (
          <optgroup key={group} label={group}>
            {groupLangs.map((lang) => (
              <option key={lang.code} value={lang.code}>
                {lang.nativeName} — {lang.englishName}
                {lang.dir === 'rtl' ? ' (RTL)' : ''}
              </option>
            ))}
          </optgroup>
        );
      })}
    </select>
  );
};
