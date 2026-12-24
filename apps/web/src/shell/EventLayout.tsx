import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Navigate, Outlet, useLocation, useNavigate, useParams } from 'react-router';
import {
  Activity,
  Award,
  FileBarChart2,
  LayoutDashboard,
  Mail,
  Search,
  Settings2,
  Sliders,
  Users,
} from 'lucide-react';
import { api, request } from '../lib/api.js';
import { ROLE_LABEL } from '../lib/format.js';
import { Alert, Badge, CollapsibleNav, Dialog, Spinner } from '../ui/index.js';
import { activeGroupId, navFor, navItems, type NavGroup } from './nav.js';

const GROUP_ICONS: Record<string, ReactNode> = {
  'command-centre': <LayoutDashboard aria-hidden className="size-4" />,
  'event-config': <Settings2 aria-hidden className="size-4" />,
  'people-teams': <Users aria-hidden className="size-4" />,
  'judging-eval': <Award aria-hidden className="size-4" />,
  'live-ops': <Activity aria-hidden className="size-4" />,
  communication: <Mail aria-hidden className="size-4" />,
  'reports-records': <FileBarChart2 aria-hidden className="size-4" />,
  'integrations-settings': <Sliders aria-hidden className="size-4" />,
};

const STATUS_BADGE = {
  DRAFT: { tone: 'info', label: 'Draft' },
  PUBLISHED: { tone: 'success', label: 'Live' },
  CONCLUDED: { tone: 'warning', label: 'Concluded' },
  ARCHIVED: { tone: 'info', label: 'Archived' },
} as const;

/** Event workspace: Command Centre top bar, event switcher, global search, and collapsible sidebar. */
export function EventLayout() {
  const { eventId = '' } = useParams();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const pulse = () =>
      void request('POST', `/events/${eventId}/workspace/activity`, {
        guidebook: pathname.includes('/guidebook'),
      }).catch(() => {});
    pulse();
    const timer = window.setInterval(pulse, 300000);
    return () => window.clearInterval(timer);
  }, [eventId, pathname]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const events = useQuery({ queryKey: ['my-events'], queryFn: api.myEvents });
  const mine = events.data?.find((e) => e.eventId === eventId);
  const sponsor = mine?.accessLevel === 'SPONSOR_VIEWER';

  const groups: NavGroup[] = useMemo(() => {
    if (!mine) return [];
    const baseGroups = sponsor
      ? [
          {
            id: 'report',
            label: 'Impact report',
            flat: true,
            items: [{ to: 'report', label: 'Impact report' }],
          },
        ]
      : navFor(mine.role);
    return baseGroups.map((g) => ({ ...g, icon: GROUP_ICONS[g.id] }));
  }, [mine, sponsor]);

  const items = useMemo(() => navItems(groups), [groups]);

  if (events.isPending)
    return (
      <div className="p-8">
        <Spinner label="Loading event" />
      </div>
    );
  if (!mine) {
    return (
      <main className="mx-auto max-w-content px-4 py-10 sm:px-8">
        <Alert tone="error" title="We couldn't find that event">
          It may not exist, or you may not have access to it.
        </Alert>
      </main>
    );
  }
  if (mine.accessLevel === 'SPONSOR_VIEWER' && !pathname.endsWith('/report'))
    return <Navigate to={`/events/${eventId}/report`} replace />;

  // A screen outside the caller's role is not rendered at all; the API enforces this independently (PRD §8.1).
  const section = pathname.split('/')[3] ?? '';
  const allowed = !section || items.some((i) => i.to.split('/')[0] === section);
  const statusInfo = STATUS_BADGE[mine.status];

  const searchableItems = groups.flatMap((g) =>
    g.items.map((item) => ({ ...item, groupLabel: g.label })),
  );
  const filteredSearch = searchQuery.trim()
    ? searchableItems.filter(
        (i) =>
          i.label.toLowerCase().includes(searchQuery.toLowerCase()) ||
          i.groupLabel.toLowerCase().includes(searchQuery.toLowerCase()),
      )
    : searchableItems.slice(0, 8);

  return (
    <div className="mx-auto max-w-content px-4 pb-16 sm:px-8">
      <div className="flex flex-wrap items-center justify-between gap-3 py-5">
        <div className="flex flex-wrap items-center gap-3">
          {events.data && events.data.length > 1 ? (
            <label className="flex items-center gap-2">
              <span className="sr-only">Switch event</span>
              <select
                aria-label="Switch event"
                value={mine.eventId}
                onChange={(e) => navigate(`/events/${e.target.value}`)}
                className="min-h-11 rounded-pill border border-line-strong bg-white px-3.5 py-1.5 font-display text-xl font-bold text-ink focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-ink"
              >
                {events.data.map((ev) => (
                  <option key={ev.eventId} value={ev.eventId}>
                    {ev.name}
                  </option>
                ))}
              </select>
            </label>
          ) : (
            <h1 className="text-[1.75rem] sm:text-[2.1rem]">{mine.name}</h1>
          )}
          <Badge>{sponsor ? 'Sponsor viewer' : ROLE_LABEL[mine.role]}</Badge>
          <Badge tone={statusInfo.tone}>{statusInfo.label}</Badge>
        </div>
        <button
          type="button"
          onClick={() => {
            setSearchQuery('');
            setSearchOpen(true);
          }}
          className="inline-flex min-h-11 items-center gap-3 rounded-pill border border-line-strong bg-white px-4 py-2 text-sm text-graphite shadow-card hover:bg-blush focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-ink"
        >
          <Search aria-hidden className="size-4 text-ink" />
          <span>Search anything…</span>
          <kbd className="hidden rounded border border-line bg-paper px-1.5 py-0.5 text-xs font-bold text-ink sm:inline">
            ⌘K
          </kbd>
        </button>
      </div>

      <div
        className={
          sidebarCollapsed
            ? 'grid gap-6 lg:grid-cols-[4.5rem_1fr]'
            : 'grid gap-6 lg:grid-cols-[16rem_1fr]'
        }
      >
        <CollapsibleNav
          label="Event"
          groups={groups}
          activeGroupId={activeGroupId(groups, section)}
          pageKey={pathname}
          currentLabel={items.find((i) => i.to.split('/')[0] === section)?.label}
          scope={`${sponsor ? 'SPONSOR' : mine.role}:${eventId}`}
          collapsed={sidebarCollapsed}
          onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
        />
        <main className="min-w-0">
          {allowed ? (
            <Outlet context={mine} />
          ) : (
            <Alert tone="info" title="This page isn't available to you">
              Use the menu to open the screens for your role in this event.
            </Alert>
          )}
          <footer className="mt-12 border-t border-line pt-4 text-xs text-graphite">
            {mine.name} · Powered by Arthakram
          </footer>
        </main>
      </div>

      <Dialog open={searchOpen} onClose={() => setSearchOpen(false)} title="Global Search">
        <div className="flex flex-col gap-3">
          <input
            type="search"
            autoFocus
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Jump to any section, tool, or page…"
            className="min-h-11 w-full rounded-pill border border-line-strong bg-white px-4 py-2 text-ink"
          />
          <ul className="max-h-72 divide-y divide-line overflow-y-auto">
            {filteredSearch.length === 0 ? (
              <li className="py-4 text-center text-sm text-graphite">No matching destinations.</li>
            ) : (
              filteredSearch.map((dest) => (
                <li key={`${dest.groupLabel}-${dest.to}`}>
                  <button
                    type="button"
                    onClick={() => {
                      setSearchOpen(false);
                      navigate(dest.to ? `/events/${eventId}/${dest.to}` : `/events/${eventId}`);
                    }}
                    className="flex w-full items-center justify-between px-3 py-2.5 text-left hover:bg-blush"
                  >
                    <span className="font-medium text-ink">{dest.label}</span>
                    <span className="text-xs font-bold uppercase tracking-eyebrow text-graphite">
                      {dest.groupLabel}
                    </span>
                  </button>
                </li>
              ))
            )}
          </ul>
        </div>
      </Dialog>
    </div>
  );
}
