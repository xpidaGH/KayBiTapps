import React from 'react';
import { SvgAssetDef } from '../types/tutorial';

interface SvgAssetProps {
  asset: SvgAssetDef;
  className?: string;
  ariaHidden?: boolean;
}

export const SvgAsset: React.FC<SvgAssetProps> = ({
  asset,
  className = 'h-5 w-5',
  ariaHidden = true,
}) => {
  return (
    <svg
      viewBox={asset.viewBox}
      fill="none"
      aria-hidden={ariaHidden}
      className={className}
    >
      {asset.paths.map((p, idx) => (
        <path
          key={`${asset.id}-${idx}`}
          d={p.d}
          fill={p.fill ?? 'none'}
          stroke={p.stroke}
          strokeWidth={p.strokeWidth}
          strokeLinecap={p.strokeLinecap}
          strokeLinejoin={p.strokeLinejoin}
          opacity={p.opacity}
        />
      ))}
    </svg>
  );
};
