import { useQuery } from '@tanstack/react-query';
import { Link, useOutletContext } from 'react-router';
import {
  AlertTriangle,
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  Circle,
  Clock,
  ExternalLink,
  FileCheck2,
  Megaphone,
  UserCheck,
  UserPlus,
  Users,
} from 'lucide-react';
import type { MyEvent } from '@arthakram/shared';
import { eventApi, MODE_LABEL, TYPE_LABEL, useEvent } from '../../lib/events.js';
import { formatDate, formatDateTime, ROLE_LABEL } from '../../lib/format.js';
import { opsApi } from '../../lib/ops.js';
import { useSession } from '../../shell/session.js';
import { Alert, Badge, Card, Spinner } from '../../ui/index.js';
import { ParticipantPanel } from '../participant/DashboardPanel.js';
import { DashboardCards } from '../ops/DashboardCards.js';
import { StaffPanel } from '../staff/StaffPages.js';
import { JudgeRoundsPanel } from '../judging/JudgePages.js';

function greetingForHour(hour: number) {
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

function isErrorObj(x: unknown): x is { error: string } {
  return typeof x === 'object' && x !== null && 'error' in x;
}

/** Role-aware Command Centre overview built from real persisted data. */
export function EventOverviewPage() {
  const mine = useOutletContext<MyEvent>();
  const { user } = useSession();
  const event = useEvent(mine.eventId);
  const rounds = useQuery({
    queryKey: ['rounds', mine.eventId],
    queryFn: () => eventApi.rounds(mine.eventId),
  });
  const announcements = useQuery({
    queryKey: ['announcements', mine.eventId],
    queryFn: () => eventApi.announcements(mine.eventId),
  });
  const guidebook = useQuery({
    queryKey: ['guidebook', mine.eventId],
    queryFn: () => eventApi.guidebook(mine.eventId),
  });
  const checks = useQuery({
    queryKey: ['publish-checks', mine.eventId],
    queryFn: () => eventApi.checks(mine.eventId),
    enabled: mine.role === 'ADMIN' && mine.status === 'DRAFT',
  });
  const dashboard = useQuery({
    queryKey: ['dashboard', mine.eventId],
    queryFn: () => opsApi.dashboard(mine.eventId),
    enabled: mine.role === 'ADMIN' && mine.status !== 'DRAFT',
  });

  if (event.isPending) return <Spinner label="Loading overview" />;
  const e = event.data;
  if (!e) return <Alert tone="error" title="We couldn't load this event" />;
  const base = `/events/${mine.eventId}`;

  const steps = [
    {
      done: Boolean(rounds.data?.some((r) => r.submissionDeadline)),
      label: 'Set a submission deadline',
      to: `${base}/rounds`,
    },
    {
      done: Boolean(guidebook.data?.published),
      label: 'Publish the guidebook',
      to: `${base}/guidebook`,
    },
    { done: e.status !== 'DRAFT', label: 'Publish the event', to: `${base}/setup` },
    { done: e.registrationStatus === 'OPEN', label: 'Open registration', to: `${base}/setup` },
  ];
  const doneCount = steps.filter((s) => s.done).length;
  const setupPct = Math.round((doneCount / steps.length) * 100);
  const firstName = user?.name?.split(/\s+/)[0] || 'there';
  const greeting = greetingForHour(new Date().getHours());

  if (mine.role === 'ADMIN') {
    const d = dashboard.data;
    const teamsCount =
      d && !isErrorObj(d.teams) ? d.teams.complete + d.teams.incomplete : undefined;
    const regsCount = d && !isErrorObj(d.participants) ? d.participants.registered : undefined;
    const checkedInCount = d && !isErrorObj(d.checkin) ? d.checkin.checkedIn : undefined;
    const urgentIssues = d && !isErrorObj(d.issues) ? d.issues.urgent : [];
    const firstIncomplete = steps.find((s) => !s.done);

    return (
      <div className="flex flex-col gap-6">
        {/* Hero row: Greeting + Event at a Glance */}
        <div className="grid gap-4 lg:grid-cols-[1fr_22rem]">
          <div className="flex flex-col justify-center">
            <p className="text-xs font-bold uppercase tracking-eyebrow text-graphite">
              Command Centre
            </p>
            <h2 className="mt-1 text-[1.75rem] sm:text-[2.25rem]">
              {greeting}, {firstName}!
            </h2>
            <p className="mt-1 text-graphite">Here&apos;s what&apos;s happening with your event.</p>
          </div>
          <Card
            footerLabel={`${TYPE_LABEL[e.type]} · ${MODE_LABEL[e.mode]}`}
            className="border border-line"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-xs font-bold uppercase tracking-eyebrow text-graphite">
                  Event at a Glance
                </p>
                <p className="mt-1 font-display text-lg font-bold text-ink">{e.name}</p>
                <p className="mt-0.5 text-sm text-graphite">
                  {formatDate(e.startsAt, e.timeZone)} – {formatDate(e.endsAt, e.timeZone)}
                  {e.venue ? ` · ${e.venue}` : ''}
                </p>
              </div>
              <Link
                to={`/e/${e.slug}`}
                className="inline-flex shrink-0 items-center gap-1 rounded-pill border border-line-strong bg-paper px-3 py-1.5 text-xs font-bold text-ink no-underline hover:bg-blush"
              >
                View Event <ExternalLink aria-hidden className="size-3.5" />
              </Link>
            </div>
          </Card>
        </div>

        {/* 4 KPI Summary Cards */}
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <Link to={`${base}/teams`} className="block no-underline">
            <Card className="h-full border border-line transition-colors hover:border-ember">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-eyebrow text-graphite">
                  Teams
                </span>
                <Users aria-hidden className="size-4 text-graphite" />
              </div>
              <p className="mt-2 font-display text-3xl font-extrabold text-ink">
                {teamsCount ?? '—'}
              </p>
              <p className="mt-1 text-xs text-graphite">
                {d && !isErrorObj(d.teams)
                  ? `${d.teams.complete} complete · ${d.teams.incomplete} forming`
                  : 'Publish event to track teams'}
              </p>
            </Card>
          </Link>

          <Link to={`${base}/participants`} className="block no-underline">
            <Card className="h-full border border-line transition-colors hover:border-ember">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-eyebrow text-graphite">
                  Registrations
                </span>
                <UserPlus aria-hidden className="size-4 text-graphite" />
              </div>
              <p className="mt-2 font-display text-3xl font-extrabold text-ink">
                {regsCount ?? '—'}
              </p>
              <p className="mt-1 text-xs text-graphite">
                {d && !isErrorObj(d.participants)
                  ? `${d.participants.inTeam} in a team · ${d.participants.noTeam} solo`
                  : 'Open registration in Setup'}
              </p>
            </Card>
          </Link>

          <Link to={`${base}/checkin`} className="block no-underline">
            <Card className="h-full border border-line transition-colors hover:border-ember">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-eyebrow text-graphite">
                  Checked In
                </span>
                <UserCheck aria-hidden className="size-4 text-graphite" />
              </div>
              <p className="mt-2 font-display text-3xl font-extrabold text-ink">
                {checkedInCount ?? '—'}
              </p>
              <p className="mt-1 text-xs text-graphite">
                {d && !isErrorObj(d.checkin)
                  ? `of ${d.checkin.participants} registered`
                  : 'Ready for event day'}
              </p>
            </Card>
          </Link>

          <Link to={`${base}/setup`} className="block no-underline">
            <Card className="h-full border border-line transition-colors hover:border-ember">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-eyebrow text-graphite">
                  Setup Complete
                </span>
                <CheckCircle2 aria-hidden className="size-4 text-success-fg" />
              </div>
              <p className="mt-2 font-display text-3xl font-extrabold text-ink">{setupPct}%</p>
              <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-blush">
                <div
                  className="h-full rounded-full bg-ember transition-all"
                  style={{ width: `${setupPct}%` }}
                />
              </div>
            </Card>
          </Link>
        </div>

        {/* 2-Column Bento Grid: Attention/Operations + Quick Access/Deadlines */}
        <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
          <div className="flex flex-col gap-6">
            {(urgentIssues.length > 0 || firstIncomplete) && (
              <Card className="border border-ember bg-blush/50">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <AlertTriangle aria-hidden className="mt-0.5 size-5 shrink-0 text-ink" />
                    <div>
                      <h3 className="text-base font-bold text-ink">Attention Required</h3>
                      <p className="mt-0.5 text-sm text-graphite">
                        {urgentIssues.length > 0
                          ? `${urgentIssues.length} urgent issue${urgentIssues.length === 1 ? '' : 's'} reported in Live Operations.`
                          : `${steps.length - doneCount} setup step${steps.length - doneCount === 1 ? '' : 's'} remaining: ${firstIncomplete?.label}.`}
                      </p>
                    </div>
                  </div>
                  <Link
                    to={urgentIssues.length > 0 ? `${base}/issues` : (firstIncomplete?.to ?? base)}
                    className="inline-flex min-h-10 items-center gap-1.5 rounded-pill border border-ember bg-ember px-4 py-1.5 text-sm font-bold text-on-ember no-underline hover:brightness-95"
                  >
                    Review <ArrowRight aria-hidden className="size-4" />
                  </Link>
                </div>
              </Card>
            )}

            {e.status === 'DRAFT' ? (
              <Card footerLabel="Getting ready" className="border border-line">
                <h3>Setup checklist</h3>
                <ul className="mt-3 flex flex-col gap-2.5">
                  {steps.map((s) => (
                    <li key={s.label} className="flex items-center gap-2.5">
                      {s.done ? (
                        <CheckCircle2
                          aria-label="Done"
                          className="size-5 shrink-0 text-success-fg"
                        />
                      ) : (
                        <Circle aria-label="To do" className="size-5 shrink-0 text-graphite" />
                      )}
                      <Link to={s.to} className="font-medium text-ink">
                        {s.label}
                      </Link>
                    </li>
                  ))}
                </ul>
                {checks.data && checks.data.blocking.length > 0 && (
                  <p className="mt-3 text-sm text-graphite">
                    Still needed to publish: {checks.data.blocking.join(', ')}.
                  </p>
                )}
              </Card>
            ) : (
              <DashboardCards mine={mine} />
            )}
          </div>

          <div className="flex flex-col gap-6">
            {/* Quick Access 2x2 Grid */}
            <Card footerLabel="Shortcuts" className="border border-line">
              <h3>Quick Access</h3>
              <div className="mt-3 grid grid-cols-2 gap-3">
                <Link
                  to={`${base}/announcements`}
                  className="flex flex-col items-start gap-2 rounded-card border border-line bg-paper p-3.5 text-sm font-bold text-ink no-underline transition-colors hover:border-ember hover:bg-blush"
                >
                  <Megaphone aria-hidden className="size-5 text-ink" />
                  <span>Send Announcement</span>
                </Link>
                <Link
                  to={`${base}/rounds`}
                  className="flex flex-col items-start gap-2 rounded-card border border-line bg-paper p-3.5 text-sm font-bold text-ink no-underline transition-colors hover:border-ember hover:bg-blush"
                >
                  <CalendarClock aria-hidden className="size-5 text-ink" />
                  <span>Add Deadline</span>
                </Link>
                <Link
                  to={`${base}/people`}
                  className="flex flex-col items-start gap-2 rounded-card border border-line bg-paper p-3.5 text-sm font-bold text-ink no-underline transition-colors hover:border-ember hover:bg-blush"
                >
                  <UserPlus aria-hidden className="size-5 text-ink" />
                  <span>Add Participant</span>
                </Link>
                <Link
                  to={`${base}/submissions`}
                  className="flex flex-col items-start gap-2 rounded-card border border-line bg-paper p-3.5 text-sm font-bold text-ink no-underline transition-colors hover:border-ember hover:bg-blush"
                >
                  <FileCheck2 aria-hidden className="size-5 text-ink" />
                  <span>View Submissions</span>
                </Link>
              </div>
            </Card>

            {/* Deadlines Upcoming */}
            <Card className="border border-line">
              <div className="flex items-center justify-between gap-2">
                <h3>Deadlines Upcoming</h3>
                <Link to={`${base}/rounds`} className="text-xs font-bold text-ink">
                  View All →
                </Link>
              </div>
              <ul className="mt-3 flex flex-col gap-3">
                {rounds.data?.length === 0 && (
                  <li className="text-sm text-graphite">No rounds configured yet.</li>
                )}
                {rounds.data?.map((r) => (
                  <li
                    key={r.id}
                    className="flex items-start justify-between gap-2 border-b border-line pb-2.5 last:border-b-0 last:pb-0"
                  >
                    <div className="flex items-start gap-2">
                      <Clock aria-hidden className="mt-0.5 size-4 shrink-0 text-graphite" />
                      <div>
                        <p className="text-sm font-bold text-ink">{r.name}</p>
                        <p className="text-xs text-graphite">
                          {r.submissionDeadline
                            ? formatDateTime(r.submissionDeadline, e.timeZone)
                            : 'No deadline set'}
                        </p>
                      </div>
                    </div>
                    {!r.submissionDeadline && <Badge tone="warning">Unset</Badge>}
                  </li>
                ))}
              </ul>
            </Card>

            {/* Latest Announcements */}
            <Card className="border border-line">
              <div className="flex items-center justify-between gap-2">
                <h3>Latest Announcements</h3>
                <Link to={`${base}/announcements`} className="text-xs font-bold text-ink">
                  All →
                </Link>
              </div>
              {announcements.data?.length === 0 && (
                <p className="mt-2 text-sm text-graphite">Nothing posted yet.</p>
              )}
              <ul className="mt-3 flex flex-col gap-3">
                {announcements.data?.slice(0, 3).map((a) => (
                  <li key={a.id} className="border-b border-line pb-2.5 last:border-b-0 last:pb-0">
                    <p className="text-sm font-bold text-ink">{a.title}</p>
                    <p className="mt-0.5 line-clamp-2 text-xs text-graphite">{a.body}</p>
                  </li>
                ))}
              </ul>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <h2>Overview</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        <Card footerLabel={`${TYPE_LABEL[e.type]} · ${MODE_LABEL[e.mode]}`}>
          <dl className="grid gap-3">
            <div>
              <dt className="text-xs font-bold uppercase tracking-eyebrow text-ink">Starts</dt>
              <dd>{formatDateTime(e.startsAt, e.timeZone)}</dd>
            </div>
            <div>
              <dt className="text-xs font-bold uppercase tracking-eyebrow text-ink">Ends</dt>
              <dd>{formatDateTime(e.endsAt, e.timeZone)}</dd>
            </div>
            {e.venue && (
              <div>
                <dt className="text-xs font-bold uppercase tracking-eyebrow text-ink">Venue</dt>
                <dd>{e.venue}</dd>
              </div>
            )}
          </dl>
        </Card>
        <Card footerLabel={`You are ${ROLE_LABEL[mine.role]}`}>
          <h3>Deadlines</h3>
          <ul className="mt-2 flex flex-col gap-2">
            {rounds.data?.map((r) => (
              <li key={r.id}>
                <strong>{r.name}</strong>:{' '}
                {r.submissionDeadline ? (
                  formatDateTime(r.submissionDeadline, e.timeZone)
                ) : (
                  <Badge tone="warning">No deadline set</Badge>
                )}
              </li>
            ))}
          </ul>
        </Card>
      </div>

      {mine.role === 'STAFF' && <StaffPanel mine={mine} />}
      {mine.role === 'PARTICIPANT' && <ParticipantPanel mine={mine} />}
      {mine.role === 'JUDGE' && (
        <section aria-labelledby="judge-h" className="flex flex-col gap-3">
          <h3 id="judge-h">Your rounds</h3>
          <JudgeRoundsPanel mine={mine} />
        </section>
      )}

      <section aria-labelledby="latest-h" className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h3 id="latest-h">Latest announcements</h3>
          <Link to={`${base}/announcements`} className="text-sm">
            All announcements
          </Link>
        </div>
        {announcements.data?.length === 0 && <p>Nothing posted yet.</p>}
        {announcements.data?.slice(0, 3).map((a) => (
          <Card key={a.id} footerLabel={formatDateTime(a.createdAt, e.timeZone)}>
            <h4 className="font-display text-lg font-bold">{a.title}</h4>
            <p className="mt-1 whitespace-pre-line">{a.body}</p>
          </Card>
        ))}
      </section>
    </div>
  );
}
