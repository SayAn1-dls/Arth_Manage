import { useId, useState, type ReactNode } from 'react';
import { NavLink } from 'react-router';
import { PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import { cn } from './cn.js';
import { isGroupOpen, useNavChoices } from './navState.js';

export interface CollapsibleNavItem {
  to: string;
  label: string;
  end?: boolean;
}

export interface CollapsibleNavGroup {
  /** Stable identifier: used for persistence, never the visible label. */
  id: string;
  label: string;
  items: CollapsibleNavItem[];
  /** Render the links directly, without a heading (single-destination menus). */
  flat?: boolean;
  /** Optional icon rendered beside the group heading. */
  icon?: ReactNode;
}

export interface CollapsibleNavProps {
  label: string;
  groups: CollapsibleNavGroup[];
  /** Group that holds the current page; opened by default and revealed again on each navigation. */
  activeGroupId: string | null;
  /** Identifies the current page so a navigation re-reveals its group. */
  pageKey: string;
  /** Persistence scope, e.g. role + event, so preferences never leak between them. */
  scope: string;
  /** Name of the current page, shown on the small-screen menu button. */
  currentLabel?: string;
  /** Enable desktop collapse-to-rail toggle. */
  collapsed?: boolean;
  onToggleCollapse?: () => void;
}

const linkClass = ({ isActive }: { isActive: boolean }) =>
  cn(
    'flex min-h-10 items-center rounded-r-pill border-l-4 py-2 pl-7 pr-4 text-sm text-ink no-underline transition-colors hover:bg-blush',
    isActive ? 'border-ember bg-blush font-bold' : 'border-transparent font-medium text-graphite',
  );

/** Role-agnostic collapsible sidebar. Role definitions live elsewhere; this only renders and remembers. */
export function CollapsibleNav({
  label,
  groups,
  activeGroupId,
  pageKey,
  scope,
  currentLabel,
  collapsed = false,
  onToggleCollapse,
}: CollapsibleNavProps) {
  const base = useId();
  // Below lg the whole menu folds behind one button so it never pushes the page out of view.
  const [menu, setMenu] = useState({ open: false, pageKey });
  const menuOpen = menu.open && menu.pageKey === pageKey; // choosing a page closes it
  const menuId = `${base}-menu`;
  const { choices, toggle } = useNavChoices(
    scope,
    groups.map((g) => g.id),
    `${activeGroupId ?? ''}\u0000${pageKey}`,
  );
  return (
    <nav
      aria-label={label}
      className={cn(
        'flex flex-col gap-1 rounded-card border border-line bg-white p-2 shadow-card',
        collapsed && 'lg:items-center',
      )}
    >
      <button
        type="button"
        aria-expanded={menuOpen}
        aria-controls={menuId}
        onClick={() => setMenu({ open: !menuOpen, pageKey })}
        className="flex min-h-11 w-full items-center justify-between gap-2 rounded-pill border border-ink bg-white px-4 text-left font-bold text-ink hover:bg-blush focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-ink lg:hidden"
      >
        <span>
          Menu{currentLabel ? <span className="font-medium"> · {currentLabel}</span> : null}
        </span>
        <svg
          aria-hidden="true"
          viewBox="0 0 12 12"
          className={cn(
            'h-3 w-3 shrink-0 fill-none stroke-current stroke-[2] motion-safe:transition-transform motion-safe:duration-150',
            menuOpen && 'rotate-180',
          )}
        >
          <path d="M2 4.25 6 8.25l4-4" strokeLinecap="square" />
        </svg>
      </button>
      <div id={menuId} className={cn('w-full flex-col gap-1', menuOpen ? 'flex' : 'hidden lg:flex')}>
        {groups.map((g) => {
          if (g.flat)
            return g.items.map((i) => (
              <NavLink
                key={i.to}
                to={i.to}
                end={i.end}
                title={collapsed ? i.label : undefined}
                className={(s) =>
                  cn(
                    linkClass(s).replace('pl-7', 'pl-3'),
                    'gap-2.5 rounded-pill',
                    collapsed && 'lg:justify-center lg:px-2',
                  )
                }
              >
                {g.icon && <span className="shrink-0">{g.icon}</span>}
                <span className={cn(collapsed && 'lg:sr-only')}>{i.label}</span>
              </NavLink>
            ));
          const open = !collapsed && isGroupOpen(choices, g.id, activeGroupId);
          const panelId = `${base}-${g.id}`;
          return (
            <div key={g.id}>
              <button
                type="button"
                aria-expanded={open}
                aria-controls={panelId}
                title={collapsed ? g.label : undefined}
                onClick={() => {
                  if (collapsed && onToggleCollapse) onToggleCollapse();
                  toggle(g.id, open);
                }}
                className={cn(
                  'group flex min-h-10 w-full items-center justify-between gap-2 rounded-pill px-3 text-left text-xs font-bold uppercase tracking-eyebrow text-ink hover:bg-blush focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-[-3px] focus-visible:outline-ink',
                  collapsed && 'lg:justify-center lg:px-2',
                )}
              >
                <span className="flex min-w-0 items-center gap-2.5">
                  {g.icon && <span className="shrink-0">{g.icon}</span>}
                  <span className={cn('truncate', collapsed && 'lg:sr-only')}>{g.label}</span>
                </span>
                <svg
                  aria-hidden="true"
                  viewBox="0 0 12 12"
                  className={cn(
                    'h-3 w-3 shrink-0 fill-none stroke-current stroke-[2] motion-safe:transition-transform motion-safe:duration-150',
                    open && 'rotate-180',
                    collapsed && 'lg:hidden',
                  )}
                >
                  <path d="M2 4.25 6 8.25l4-4" strokeLinecap="square" />
                </svg>
              </button>
              {/* `hidden` removes collapsed links from the tab order and the accessibility tree. */}
              <div id={panelId} role="group" aria-label={g.label} hidden={!open}>
                {g.items.map((i) => (
                  <NavLink key={i.to} to={i.to} end={i.end} className={linkClass}>
                    {i.label}
                  </NavLink>
                ))}
              </div>
            </div>
          );
        })}
        {onToggleCollapse && (
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className={cn(
              'mt-2 hidden min-h-10 w-full items-center gap-2 rounded-pill border-t border-line px-3 pt-2 text-xs font-medium text-graphite hover:bg-blush hover:text-ink lg:flex',
              collapsed && 'justify-center px-2',
            )}
          >
            {collapsed ? (
              <PanelLeftOpen aria-hidden className="size-4 shrink-0" />
            ) : (
              <>
                <PanelLeftClose aria-hidden className="size-4 shrink-0" />
                <span>Collapse Sidebar</span>
              </>
            )}
          </button>
        )}
      </div>
    </nav>
  );
}
