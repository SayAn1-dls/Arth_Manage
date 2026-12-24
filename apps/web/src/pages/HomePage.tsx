import { useEffect, useState, type ReactNode } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ArrowRight, Check, CheckCircle2, TriangleAlert } from 'lucide-react';
import { Link } from 'react-router';
import { api } from '../lib/api.js';
import { Eyebrow, Logo } from '../ui/index.js';
import { useSession } from '../shell/session.js';

const SECTIONS = [
  { id: 'arenas', label: 'Arenas' },
  { id: 'features', label: 'Features' },
  { id: 'journey', label: 'Journey' },
  { id: 'next-event', label: 'Next event' },
];

const primaryCta =
  'inline-flex min-h-11 items-center gap-2 rounded-pill border border-ember bg-ember px-6 py-3 font-bold text-on-ember no-underline transition-shadow hover:shadow-[0_10px_40px_-6px_var(--ak-ember)]';
const ghostCta =
  'inline-flex min-h-11 items-center gap-2 rounded-pill border border-line-strong px-6 py-3 font-bold text-ink no-underline transition-colors hover:bg-cream hover:text-on-ember';
const glass = 'rounded-card border border-line bg-white/80 shadow-card backdrop-blur-md';

/** Decorative timer for the product preview: counts down from 2:12:32 and loops. */
export function previewClock(elapsedSeconds: number) {
  const left = 7952 - (elapsedSeconds % 7952);
  return [Math.floor(left / 3600), Math.floor(left / 60) % 60, left % 60]
    .map((n) => String(n).padStart(2, '0'))
    .join(':');
}

function PreviewClock() {
  const [t, setT] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setT((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, []);
  return <>{previewClock(t)}</>;
}

function Section({
  id,
  eyebrow,
  title,
  accent,
  children,
}: {
  id?: string;
  eyebrow: string;
  title: string;
  accent: string;
  children: ReactNode;
}) {
  return (
    <section id={id} className="mx-auto max-w-content scroll-mt-24 px-4 py-20 sm:px-8 sm:py-28">
      <Eyebrow tone="ember">{eyebrow}</Eyebrow>
      <h2 className="mt-4 text-4xl sm:text-6xl">
        {title} <span className="text-ember">{accent}</span>
      </h2>
      <div className="mt-12">{children}</div>
    </section>
  );
}

const LEADERS = [
  ['Team Quanta', 94.2],
  ['Null Pointers', 89.6],
  ['Case Closed', 86.1],
  ['Pivot Table', 81.4],
] as const;

/**
 * Illustrative product preview (demo data), hidden from assistive tech. The cards sit in normal rows, so they
 * never cover each other whatever the column width; the tilt and depth are decoration only.
 */
function HeroVisual() {
  return (
    <div aria-hidden className="hidden min-w-0 [perspective:1400px] lg:block">
      <div className="flex flex-col gap-5 [transform:rotateY(-12deg)_rotateX(6deg)] [transform-style:preserve-3d]">
        <div className="flex items-end justify-between gap-4">
          <div
            className={`${glass} flex items-center gap-3 px-4 py-3 whitespace-nowrap [transform:translateZ(40px)]`}
          >
            <span className="grid size-6 place-items-center rounded-full bg-ember text-on-ember">
              <Check className="size-3.5" strokeWidth={3} />
            </span>
            <span className="text-sm font-semibold text-ink">
              <span className="block">New team registered</span>
              <span className="block font-normal text-graphite">Byte Club</span>
            </span>
          </div>
          <div
            className={`${glass} shrink-0 px-5 py-4 whitespace-nowrap [transform:translateZ(40px)]`}
          >
            <span className="block text-[0.72rem] tracking-[0.14em] text-graphite uppercase">
              Submissions close in
            </span>
            <span className="font-display text-3xl font-extrabold text-ink tabular-nums">
              <PreviewClock />
            </span>
          </div>
        </div>

        <div className={`${glass} p-6`}>
          <div className="mb-5 flex items-center gap-3 text-sm">
            <span className="inline-flex items-center gap-1.5 rounded-pill bg-ember px-2.5 py-0.5 text-[0.7rem] font-bold tracking-widest text-on-ember uppercase">
              <i className="size-1.5 animate-pulse rounded-full bg-on-ember" /> Live
            </span>
            <span className="font-semibold text-ink">Leaderboard · Finals</span>
            <span className="ml-auto text-graphite">Round 3</span>
          </div>
          <ol className="space-y-2.5">
            {LEADERS.map(([name, score], i) => (
              <li
                key={name}
                className={`flex items-center gap-4 rounded-xl border px-4 py-3 ${i === 0 ? 'border-ember/50 bg-ember/15' : 'border-transparent bg-cream/[0.04]'}`}
              >
                <b className={`w-6 font-display ${i === 0 ? 'text-ember' : 'text-graphite'}`}>
                  0{i + 1}
                </b>
                <span className="flex-1 truncate whitespace-nowrap text-ink">{name}</span>
                <span className="h-1.5 w-20 shrink-0 overflow-hidden rounded-full bg-cream/10">
                  <span
                    className="block h-full rounded-full bg-brand-gradient"
                    style={{ width: `${score}%` }}
                  />
                </span>
                <strong className="w-10 text-right font-display text-ink">{score}</strong>
              </li>
            ))}
          </ol>
        </div>

        <div className="flex items-stretch gap-4">
          <div
            className={`${glass} flex shrink-0 items-center gap-3 p-4 [transform:translateZ(40px)]`}
          >
            <svg viewBox="0 0 64 64" className="size-14 shrink-0 -rotate-90">
              <circle
                cx="32"
                cy="32"
                r="27"
                fill="none"
                strokeWidth="6"
                className="stroke-cream/10"
              />
              <circle
                cx="32"
                cy="32"
                r="27"
                fill="none"
                strokeWidth="6"
                strokeLinecap="round"
                strokeDasharray="170"
                strokeDashoffset="22"
                className="stroke-ember"
              />
            </svg>
            <div>
              <span className="block text-[0.72rem] tracking-[0.14em] text-graphite uppercase">
                Judge score
              </span>
              <span className="font-display text-3xl font-extrabold text-ink">
                8.7<small className="text-base text-graphite">/10</small>
              </span>
              <span className="mt-1 flex gap-1.5">
                {['Impact', 'Execution'].map((c) => (
                  <i
                    key={c}
                    className="rounded-pill border border-line-strong px-2 py-px text-[0.68rem] text-graphite not-italic"
                  >
                    {c}
                  </i>
                ))}
              </span>
            </div>
          </div>
          <div className={`${glass} min-w-0 flex-1 p-4 [transform:translateZ(40px)]`}>
            <span className="block text-[0.72rem] tracking-[0.14em] text-graphite uppercase">
              Submissions
            </span>
            <span className="font-display text-4xl font-extrabold whitespace-nowrap text-ink">
              128 <small className="text-sm font-semibold text-success-fg">+12 today</small>
            </span>
            <svg viewBox="0 0 120 36" className="mt-2 h-9 w-full">
              <path
                d="M0 30 L15 27 L30 28 L45 20 L60 22 L75 14 L90 15 L105 7 L120 4"
                fill="none"
                strokeWidth="2.5"
                className="stroke-ember"
              />
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
}

const ARENAS = [
  {
    title: 'Hackathons',
    body: "Form a team, ship a working product against the clock, and demo it to judges who've built the real thing.",
    points: ['Team formation & invites', 'Round-based submissions', 'Live project review'],
  },
  {
    title: 'Case competitions',
    body: 'Crack a real business problem, build the deck, defend your numbers. Strategy over syntax.',
    points: ['Guidebook & case brief', 'Shortlists across rounds', 'Calibrated scoring'],
  },
];

const FEATURES = [
  {
    title: 'Calibrated judging',
    body: 'Scores are normalised across panels, so a strict judge never sinks a great team.',
    wide: true,
  },
  { title: 'Helpdesk', body: 'Teams raise a ticket, staff fix it.' },
  { title: 'Verifiable certificates', body: 'Every certificate checks out with one link.' },
  { title: 'Shortlists', body: 'Move teams between rounds in a click.' },
  { title: 'Google Sheets sync', body: 'Registrations and scores mirror to your sheet.' },
];

const JOURNEY = [
  ['Register', 'Sign up, verify, and get your event pass in minutes.'],
  ['Team up', 'Build your squad or get matched with people who complement you.'],
  ['Submit', 'Upload decks, repos and demos before the round closes.'],
  ['Judging', 'Panels score on clear rubrics, calibrated for fairness.'],
  ['Results', 'Shortlists and winners announced live, straight from the platform.'],
  ['Certificate', 'Verifiable certificates for every participant who shows up.'],
];

const ROLES = [
  ['Participant', 'Register, form teams, submit work and track every round in one place.'],
  ['Judge', 'A focused workspace to review projects and score against the rubric.'],
  ['Core Admin', 'Set up events, rounds, shortlists and results from a single command centre.'],
  ['Helping Staff', 'Run the helpdesk, check people in and keep event day moving.'],
];

const tile =
  'rounded-card border border-line bg-white bg-gradient-to-br from-white to-paper p-7 transition-colors hover:border-ember/50';

export function HomePage() {
  const { user } = useSession();
  const health = useQuery({ queryKey: ['health'], queryFn: api.health });

  return (
    <div className="relative min-h-dvh overflow-x-clip">
      <header className="sticky top-0 z-30 bg-paper/60 backdrop-blur-xl">
        <div className="mx-auto flex max-w-content items-center justify-between gap-6 px-4 py-4 sm:px-8">
          <Link to="/" aria-label="Arthakram home" className="shrink-0">
            <Logo width={140} />
          </Link>
          <nav aria-label="Sections" className="hidden gap-8 md:flex">
            {SECTIONS.map((s) => (
              <a
                key={s.id}
                href={`#${s.id}`}
                className="text-graphite no-underline transition-colors hover:text-ink"
              >
                {s.label}
              </a>
            ))}
          </nav>
          <div className="flex items-center gap-5">
            {user ? (
              <Link to="/events" className={primaryCta}>
                Open my events
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="font-semibold text-graphite no-underline hover:text-ink"
                >
                  Sign in
                </Link>
                <Link to="/register" className={primaryCta}>
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main>
        <section className="mx-auto grid max-w-content items-center gap-10 px-4 pt-14 pb-20 sm:px-8 lg:min-h-[calc(100dvh-5rem)] lg:grid-cols-[1.05fr_1fr]">
          <div>
            <Eyebrow tone="ember">Product &amp; Consulting Club · Rishihood University</Eyebrow>
            <h1
              className="mt-6 text-[clamp(4rem,11vw,9.5rem)] leading-[0.86] tracking-[-0.045em]"
              aria-label="Build. Pitch. Win. Every hackathon and case competition, in one place."
            >
              <span className="block text-cream">Build.</span>
              <span className="block text-transparent [-webkit-text-stroke:2px_var(--ak-paper)]">
                Pitch.
              </span>
              <span className="block bg-brand-gradient bg-clip-text pb-2 text-transparent">
                Win.
              </span>
            </h1>
            <p className="mt-8 text-xl text-graphite">
              Hackathons and case competitions, run end to end, from registration to certificate.
            </p>
            <div className="mt-10 flex flex-wrap gap-4">
              <a href="#next-event" className={primaryCta}>
                Register for the next event <ArrowRight aria-hidden className="size-5" />
              </a>
              <a href="#features" className={ghostCta}>
                See the platform
              </a>
            </div>
          </div>
          <HeroVisual />
        </section>

        <Section id="arenas" eyebrow="Two arenas" title="Pick your" accent="battlefield.">
          <div className="grid gap-6 md:grid-cols-2">
            {ARENAS.map((a, i) => (
              <article key={a.title} className={`${tile} p-9`}>
                <span className="font-display text-6xl font-extrabold text-ember">0{i + 1}</span>
                <h3 className="mt-6 text-3xl">{a.title}</h3>
                <p className="mt-3 text-graphite">{a.body}</p>
                <ul className="mt-6 space-y-2">
                  {a.points.map((p) => (
                    <li key={p} className="flex items-center gap-3 text-ink">
                      <Check aria-hidden className="size-4 text-ember" /> {p}
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </Section>

        <Section id="features" eyebrow="The platform" title="Everything event day" accent="needs.">
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((f) => (
              <article key={f.title} className={`${tile} ${f.wide ? 'lg:col-span-2' : ''}`}>
                <h3 className="text-2xl">{f.title}</h3>
                <p className="mt-2 text-graphite">{f.body}</p>
              </article>
            ))}
          </div>
        </Section>

        <Section id="journey" eyebrow="The journey" title="Registration to" accent="certificate.">
          <ol className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {JOURNEY.map(([title, body], i) => (
              <li key={title} className={tile}>
                <span className="font-display text-5xl font-extrabold text-ember">0{i + 1}</span>
                <h3 className="mt-4 text-2xl">{title}</h3>
                <p className="mt-2 text-graphite">{body}</p>
              </li>
            ))}
          </ol>
        </Section>

        <Section eyebrow="Built for everyone in the room" title="Four roles." accent="One stage.">
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {ROLES.map(([title, body], i) => (
              <article key={title} className={tile}>
                <span className="text-sm font-bold text-graphite">0{i + 1}</span>
                <h3 className="mt-3 text-2xl">{title}</h3>
                <p className="mt-2 text-graphite">{body}</p>
              </article>
            ))}
          </div>
        </Section>

        <section
          id="next-event"
          className="relative scroll-mt-24 overflow-hidden px-4 py-28 text-center sm:px-8"
        >
          <div
            aria-hidden
            className="pointer-events-none absolute top-1/2 left-1/2 size-[44rem] -translate-1/2 rounded-full bg-ember/20 blur-3xl"
          />
          <div className="relative">
            <Eyebrow tone="ember">Next event</Eyebrow>
            <h2 className="mx-auto mt-4 max-w-[14ch] text-5xl sm:text-7xl">
              Your idea deserves a <span className="text-ember">stage.</span>
            </h2>
            <p className="mx-auto mt-6 text-lg text-graphite">
              Create an account to register when the next event opens, or open the events you're
              already part of.
            </p>
            <div className="mt-10 flex flex-wrap justify-center gap-4">
              {user ? (
                <Link to="/events" className={primaryCta}>
                  Open my events <ArrowRight aria-hidden className="size-5" />
                </Link>
              ) : (
                <>
                  <Link to="/register" className={primaryCta}>
                    Create an account <ArrowRight aria-hidden className="size-5" />
                  </Link>
                  <Link to="/login" className={ghostCta}>
                    Sign in
                  </Link>
                </>
              )}
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-content flex-wrap items-center justify-between gap-6 px-4 py-10 sm:px-8">
          <Logo width={130} />
          <div className="flex flex-wrap items-center gap-3 text-sm" aria-live="polite">
            {health.isPending && <span className="text-graphite">Checking platform…</span>}
            {health.isError && (
              <span className="inline-flex items-center gap-2 text-error-fg">
                <TriangleAlert aria-hidden className="size-4" /> API unreachable
              </span>
            )}
            {health.data?.database === 'up' && (
              <span className="inline-flex items-center gap-2 text-success-fg">
                <CheckCircle2 aria-hidden className="size-4" /> API and database are up
              </span>
            )}
            {health.data?.database === 'down' && (
              <span className="inline-flex items-center gap-2 text-warning-fg">
                <TriangleAlert aria-hidden className="size-4" /> API is up, database is down
              </span>
            )}
          </div>
          <p className="text-sm text-graphite">
            Product &amp; Consulting Club · Rishihood University
          </p>
        </div>
      </footer>
    </div>
  );
}
