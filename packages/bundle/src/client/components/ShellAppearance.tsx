import * as React from 'react';

/** Shell branding and the desktop's silver frosted appearance. */
export function ShellAppearance() {
  const desktop = /\bElectron\//u.test(navigator.userAgent);
  return <style>{`
    [class$="_sidebarCol"] { border-right-color: transparent; }
    [data-platform="darwin"] [class$="_centerCol"] { border-left-color: transparent; }
    [data-side="sidebar"]:hover { background: color-mix(in srgb, var(--dsw-alias-label-primary) 5%, transparent); }
    [data-side="sidebar"][data-dragging] { background: color-mix(in srgb, var(--dsw-alias-label-primary) 9%, transparent); }
    /* Slot wrappers nest the mark; hide residual EmptyHero headline + preview badge. */
    [class*="_headline"]:has([data-praxis-hero-lockup]) > [class*="_titleGroup"] { display: none !important; }
    [data-praxis-hero-lockup] { animation: none !important; transform: translateY(-20px) !important; }
    /* The expanded sidebar already shows a wordmark. */
    [class*="_brandIdentity"]:has([data-praxis-sidebar-lockup]) [class*="_brandName"] { display: none !important; }
    [class*="_brandIdentity"]:has([data-praxis-sidebar-lockup]) { gap: 0 !important; }
    [data-praxis-sidebar-lockup] { display: inline-flex; align-items: center; }
    [data-praxis-sidebar-lockup] img { object-fit: contain; }
    [data-praxis-sidebar-icon] { display: none; }
    [data-sidebar-collapsed]:not([data-sidebar-drawer]) [data-praxis-sidebar-wordmark] { display: none; }
    [data-sidebar-collapsed]:not([data-sidebar-drawer]) [data-praxis-sidebar-icon] { display: block; }
    [data-slot="sidebar.panellist.actions"] div:has(> div > [role="menuitem"] [data-praxis-hidden-panel]),
    [data-shortcut-modal="settings"] nav button:has([data-praxis-hidden-panel]),
    [data-slot="sidebar"] nav div:has(> button [data-praxis-hidden-panel]) { display: none; }
    ${desktop ? silverGlass : ''}
  `}</style>;
}

const silverGlass = `
  @media (prefers-reduced-transparency: no-preference) {
    @supports (backdrop-filter: blur(1px)) and (color: light-dark(white, black)) {
      body {
        --praxis-glass-panel: light-dark(rgb(255 255 255 / 57%), rgb(44 52 67 / 62%));
        --praxis-glass-rim: light-dark(rgb(255 255 255 / 88%), rgb(232 241 255 / 24%));
        --praxis-glass-edge: light-dark(rgb(72 90 115 / 14%), rgb(228 238 254 / 16%));
        --praxis-glass-filter: blur(42px) saturate(92%);
      }

      [data-slot="root"] > :has(> [data-shell-overlay]) {
        background-image: linear-gradient(138deg,
          light-dark(#dce4ef, #202935), light-dark(#f9fafc, #161d26) 54%, light-dark(#edf1f6, #29313e));
      }

      :has(> [data-shell-overlay]) > :has(> * > [data-slot="main"]),
      [data-slot="main.conversation"] > [data-phase],
      [data-rightbar-col] {
        background-color: transparent;
      }

      /* Keep the mounted right panel transparent until it is opened. */
      [data-sidebar-right-panel][data-sidebar-right-open] {
        background-color: color-mix(in srgb, var(--praxis-glass-panel) 46%, var(--dsw-alias-bg-base));
      }

      :has(> [data-shell-overlay]):not([data-sidebar-drawer]) > :has(> [data-slot="sidebar"]) {
        position: relative;
        isolation: isolate;
        background: transparent;
      }

      /* Filter the backing so menus and tooltips keep their positioning. */
      :has(> [data-shell-overlay]):not([data-sidebar-drawer]) > :has(> [data-slot="sidebar"])::before {
        content: '';
        position: absolute;
        inset: 0;
        z-index: -1;
        pointer-events: none;
        background: light-dark(rgb(255 255 255 / 37%), rgb(26 33 44 / 50%));
        box-shadow: inset -1px 0 var(--praxis-glass-edge), inset -2px 0 var(--praxis-glass-rim);
        backdrop-filter: var(--praxis-glass-filter);
      }

      :has(> [data-shell-overlay]):not([data-sidebar-drawer]) > * > [data-slot="sidebar"] > :has([data-slot="sidebar.session.action"]) {
        background: transparent;
      }

      [data-composer-card], [data-slot="sidebar.session.action"] button {
        background-color: var(--praxis-glass-panel);
        box-shadow: inset 0 1px var(--praxis-glass-rim),
          0 0 0 1px var(--praxis-glass-edge),
          0 8px 24px -12px light-dark(rgb(51 66 89 / 14%), rgb(0 0 0 / 34%));
      }

      [data-menu-material="translucent"] {
        --dsw-menu-surface-fill: color-mix(in srgb, var(--praxis-glass-panel) 42%, var(--dsw-alias-bg-base));
        --dsw-menu-backdrop-filter: var(--praxis-glass-filter);
      }

      [data-slot="sidebar.session.action"] button {
        border-color: transparent;
      }

      @media (hover: hover) {
        [data-slot="sidebar.session.action"] button:hover {
          background-image: radial-gradient(ellipse at 20% 0%,
            light-dark(rgb(255 255 255 / 58%), rgb(225 235 255 / 14%)), transparent 76%);
        }
      }

      [data-slot="sidebar.session.action"] button:active {
        background-color: light-dark(rgb(216 236 244 / 82%), rgb(157 204 219 / 18%));
      }
    }
  }
`;
