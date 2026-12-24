import { LogOut } from 'lucide-react';
import { Link, Outlet, useNavigate } from 'react-router';
import { Button, Logo } from '../ui/index.js';
import { useSession } from './session.js';

/** Top bar shared by every signed-in screen, whatever the role. */
export function AppShell() {
  const { user, signOut } = useSession();
  const navigate = useNavigate();
  const initials =
    user?.name
      ?.split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? '')
      .join('') || 'A';

  return (
    <div className="min-h-dvh bg-paper">
      <header className="sticky top-0 z-30 border-b border-line bg-paper/70 backdrop-blur-xl">
        <div className="mx-auto flex max-w-content items-center justify-between gap-3 px-4 py-2.5 sm:px-8">
          <Link to="/events" aria-label="My events" className="shrink-0">
            <Logo width={132} className="hidden sm:block" />
            <Logo mark width={36} className="sm:hidden" />
          </Link>
          <div className="flex min-w-0 items-center gap-2 sm:gap-3">
            <div className="flex items-center gap-2 rounded-pill border border-line bg-paper px-2.5 py-1">
              <span
                aria-hidden
                className="flex size-6 shrink-0 items-center justify-center rounded-full bg-ember text-xs font-bold text-on-ember"
              >
                {initials}
              </span>
              <span className="hidden max-w-40 truncate text-sm font-medium text-ink sm:inline">
                {user?.name}
              </span>
            </div>
            <Button
              variant="ghost"
              icon={<LogOut aria-hidden className="size-4" />}
              onClick={async () => {
                await signOut();
                navigate('/login');
              }}
            >
              <span className="hidden sm:inline">Sign out</span>
            </Button>
          </div>
        </div>
      </header>
      <Outlet />
    </div>
  );
}
