import * as React from 'react';
import { PRAXIS_FAVICON_DATA_URL } from '../assets/praxis-favicon.js';
import {
  PRAXIS_HERO_LOCKUP_HEIGHT,
  PRAXIS_HERO_LOCKUP_DATA_URL,
  PRAXIS_HERO_LOCKUP_WIDTH,
} from '../assets/praxis-hero-lockup.js';

export type SidebarBrandLockupProps = {
  /** Official square edge hint; expanded row keeps height and expands width. */
  readonly size?: number;
};

/**
 * The expanded sidebar uses the wordmark and the collapsed rail uses the icon.
 */
export function SidebarBrandLockup({ size = 24 }: SidebarBrandLockupProps) {
  const width = Math.round((size * PRAXIS_HERO_LOCKUP_WIDTH) / PRAXIS_HERO_LOCKUP_HEIGHT);
  return (
    <span data-praxis-sidebar-lockup="" data-testid="workdsh-brand">
      <img data-praxis-sidebar-wordmark="" src={PRAXIS_HERO_LOCKUP_DATA_URL} alt="JUNSTACK 钧智科技"
        width={width} height={size} />
      <img data-praxis-sidebar-icon="" src={PRAXIS_FAVICON_DATA_URL} alt="JUNSTACK 钧智科技"
        width={size} height={size} />
    </span>
  );
}
