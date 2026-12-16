import * as React from 'react';
import type { Context } from '@deepseek-ai/cordis';
import type {} from '@deepseek-ai/dsh-client-ui-conversation/client';
import type {} from '@deepseek-ai/dsh-client-ui-sidebar/client';

const sidebar = 'sidebar.panellist';
const header = 'conversation.session.header.actions';
const settingsIcon = 'settings.section.icon';
const schedules = 'schedules';
const remotion = 'dsh-remotion.workbench';
const comfyui = 'comfyui';

export function installNavigationEntries(ctx: Context): void {
  ctx.slots.inject(header, () => ctx.slots.register({ name: header, id: comfyui, priority: -10 }, () => null));
  ctx.slots.inject(settingsIcon, () => ctx.slots.register({ name: settingsIcon, id: comfyui, priority: -10 },
    () => <span data-praxis-hidden-panel />));

  ctx.slots.inject(sidebar, () => {
    const overrides = new Map<string, () => void>();
    const sync = () => {
      const panels = ctx.slots.entriesOfSlot('main');
      const entries = ctx.slots.entriesOfSlot(sidebar);
      for (const id of [schedules, remotion]) {
        const active = overrides.get(id);
        if (!panels.some(entry => entry.options.key === id)) {
          overrides.delete(id);
          active?.();
          continue;
        }
        if (active) continue;
        const entry = entries.find(candidate => candidate.options.id === id);
        if (!entry || typeof entry.component !== 'function') continue;
        const label = entry.options.label;
        const Icon = entry.component as React.FunctionComponent<{ size?: number; active?: boolean }>;
        const dispose = ctx.slots.register({
          name: sidebar, id, order: entry.options.order, priority: (entry.options.priority ?? 0) - 1,
          label: () => {
            const text = typeof label === 'function' ? label() : label;
            return id === schedules && text === '自动化任务' ? '定时任务' : text ?? id;
          },
        }, ({ size, active }) => id === remotion ? <span data-praxis-hidden-panel /> : <Icon size={size} active={active} />);
        overrides.set(id, dispose);
      }
    };
    const unsubscribeSidebar = ctx.slots.subscribe(sidebar, sync);
    const unsubscribeMain = ctx.slots.subscribe('main', sync);
    sync();
    return () => {
      unsubscribeSidebar();
      unsubscribeMain();
      for (const dispose of overrides.values()) dispose();
    };
  });
}
