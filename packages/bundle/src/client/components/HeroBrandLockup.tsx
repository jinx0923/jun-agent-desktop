import * as React from 'react';
import {
  PRAXIS_HERO_LOCKUP_HEIGHT,
  PRAXIS_HERO_LOCKUP_DATA_URL,
  PRAXIS_HERO_LOCKUP_WIDTH,
} from '../assets/praxis-hero-lockup.js';

export type HeroBrandLockupProps = {
  /** Official square edge hint; we keep height and expand width by aspect. */
  readonly size?: number;
  readonly className?: string;
};

/**
 * Full-color wordmark in the blank-session hero.
 */
export function HeroBrandLockup({ size = 44, className }: HeroBrandLockupProps) {
  const width = Math.round((size * PRAXIS_HERO_LOCKUP_WIDTH) / PRAXIS_HERO_LOCKUP_HEIGHT);
  return (
    <img
      data-praxis-hero-lockup=""
      className={className}
      src={PRAXIS_HERO_LOCKUP_DATA_URL}
      alt="JUNSTACK 钧智科技"
      width={width}
      height={size}
      style={{ animation: 'none', transform: 'translateY(-20px)', objectFit: 'contain' }}
    />
  );
}
