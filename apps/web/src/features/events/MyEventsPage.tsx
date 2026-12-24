import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router';
import { Calendar, Plus } from 'lucide-react';
import { api } from '../../lib/api.js';
import { formatDate, ROLE_LABEL } from '../../lib/format.js';
import { Alert, Badge, Card, EmptyState, Skeleton } from '../../ui/index.js';

const statusTone = {
  DRAFT: 'info',
  PUBLISHED: 'success',
  CONCLUDED: 'warning',
  ARCHIVED: 'info',
} as const;
const statusLabel = {
  DRAFT: 'Draft',
  PUBLISHED: 'Published',
  CONCLUDED: 'Concluded',
  ARCHIVED: 'Archived',
} as const;

/** PRD FR-002: every event the user belongs to, with a role badge and status. */
export function MyEventsPage() {
  const events = useQuery({ queryKey: ['my-events'], queryFn: api.myEvents });

  return (
    <main className="mx-auto max-w-content px-4 py-8 sm:px-8">
      <p className="text-xs font-bold uppercase tracking-eyebrow text-ink">Your workspace</p>
      <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-[2rem] sm:text-[2.5rem]">My events</h1>
        <Link
          to="/events/new"
          className="inline-flex min-h-11 items-center gap-2 rounded-pill border border-ember bg-ember px-5 py-2 font-bold text-on-ember no-underline hover:brightness-95"
        >
          <Plus aria-hidden className="size-4" /> Create event
        </Link>
      </div>

      <div className="mt-6">
        {events.isPending && (
          <div className="grid gap-4 sm:grid-cols-2">
            <Skeleton className="h-36" />
            <Skeleton className="h-36" />
          </div>
        )}
        {events.isError && (
          <Alert tone="error" title="We couldn't load your events">
            Reload the page to try again.
          </Alert>
        )}
        {events.data?.length === 0 && (
          <EmptyState title="No events yet">
            Open an event link from an organiser to register, or ask to be added as a judge or
            helper.
          </EmptyState>
        )}
        {events.data && events.data.length > 0 && (
          <ul className="grid gap-5 sm:grid-cols-2">
            {events.data.map((e) => (
              <li key={e.eventId}>
                <Link
                  to={`/events/${e.eventId}`}
                  className="block h-full rounded-card border border-line no-underline transition-colors hover:border-ember focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-ink"
                >
                  <Card footerLabel={ROLE_LABEL[e.role]} className="h-full">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <Badge tone={statusTone[e.status]}>{statusLabel[e.status]}</Badge>
                    </div>
                    <h2 className="mt-3 text-xl font-bold text-ink">{e.name}</h2>
                    <p className="mt-1.5 flex items-center gap-1.5 text-sm text-graphite">
                      <Calendar aria-hidden className="size-4 shrink-0" />
                      <span>
                        {formatDate(e.startsAt, e.timeZone)} to {formatDate(e.endsAt, e.timeZone)}
                      </span>
                    </p>
                  </Card>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </main>
  );
}
