import type { Role } from '@arthakram/shared';
import type { CollapsibleNavGroup, CollapsibleNavItem } from '../ui/CollapsibleNav.js';

export type NavGroup = CollapsibleNavGroup;
export type NavEntry = CollapsibleNavItem;

const item = (to: string, label: string, end = false): NavEntry => ({ to, label, end });
const group = (id: string, label: string, items: NavEntry[], flat = false): NavGroup => ({
  id,
  label,
  items,
  flat,
});

/** Every destination across all groups, in menu order. */
export const navItems = (groups: NavGroup[]): NavEntry[] => groups.flatMap((g) => g.items);

/** The group holding the page at `section` (first path segment under /events/:eventId; '' is the overview). */
export function activeGroupId(groups: NavGroup[], section: string): string | null {
  return groups.find((g) => g.items.some((i) => i.to.split('/')[0] === section))?.id ?? null;
}

/**
 * Role-specific navigation (PRD §5.4). Entries are added as each feature ships, so the menu never links
 * to a screen that does not exist. Hiding an entry is presentation only; the API enforces permissions.
 */
export function navFor(role: Role): NavGroup[] {
  switch (role) {
    case 'ADMIN':
      return [
        group('command-centre', 'Command Centre', [item('', 'Command Centre', true)], true),
        group('event-config', 'Event Configuration', [
          item('setup', 'Event Setup'),
          item('rounds', 'Rounds & Deadlines'),
          item('structure', 'Tracks & Problems'),
          item('guidebook', 'Guidebook'),
        ]),
        group('people-teams', 'People & Teams', [
          item('people', 'People Directory'),
          item('participants', 'Participants'),
          item('teams', 'Teams'),
          item('applications', 'Applications'),
          item('access', 'Access & Matching'),
          item('helpdesk', 'Helpdesk'),
          item('exceptions', 'Exception Requests'),
        ]),
        group('judging-eval', 'Judging & Evaluation', [
          item('submissions', 'Submissions'),
          item('judging', 'Judging Workflows'),
          item('rubric', 'Rubric'),
          item('calibration', 'Judge Calibration'),
          item('integrity', 'Project Review'),
          item('advancement', 'Round Shortlists'),
          item('results', 'Results'),
        ]),
        group('live-ops', 'Live Operations', [
          item('tasks', 'Staff Tasks'),
          item('checkin', 'Check-in'),
          item('issues', 'Issues & Requests'),
          item('engagement', 'Team Engagement'),
          item('sandbox', 'Practice Workspace'),
        ]),
        group('communication', 'Communication', [
          item('announcements', 'Announcements'),
          item('communications', 'Targeted Messages'),
          item('briefing', 'Judge Briefing'),
        ]),
        group('reports-records', 'Reports & Records', [
          item('report', 'Impact Reporting'),
          item('feedback', 'Feedback'),
          item('certificates', 'Certificates'),
          item('audit', 'Audit History'),
        ]),
        group('integrations-settings', 'Integrations & Settings', [
          item('integrations', 'Connected Services'),
        ]),
      ];
    case 'PARTICIPANT':
      return [
        group('workspace', 'My workspace', [
          item('', 'Overview', true),
          item('team', 'My team'),
          item('discovery', 'Find teammates'),
          item('profile', 'My details'),
        ]),
        group('participation', 'Participation', [
          item('applications', 'Application status'),
          item('submission', 'Submission'),
          item('integrity', 'Project feedback'),
          item('exceptions', 'Request exception'),
          item('results', 'Results'),
          item('certificates', 'Certificates'),
        ]),
        group('resources', 'Information', [
          item('rounds', 'Rounds and deadlines'),
          item('structure', 'Tracks and problems'),
          item('guidebook', 'Guidebook'),
          item('announcements', 'Announcements'),
        ]),
        group('communication', 'Communication', [
          item('messages', 'Event messages'),
          item('helpdesk', 'Ask Admin'),
          item('feedback', 'Feedback'),
        ]),
      ];
    case 'JUDGE':
      return [
        group('judging', 'Judging', [
          item('', 'Overview', true),
          item('judge', 'My teams'),
          item('practice', 'Practice team'),
          item('integrity', 'Market context'),
        ]),
        group('resources', 'Resources', [
          item('briefing', 'Pinned briefing'),
          item('guidebook', 'Guidebook'),
          item('announcements', 'Announcements'),
        ]),
        group('communication', 'Communication', [
          item('helpdesk', 'Ask Admin'),
          item('feedback', 'Feedback'),
        ]),
      ];
    case 'STAFF':
      return [
        group('tasks', 'My tasks', [item('', 'Overview', true), item('tasks', 'My tasks')]),
        group('operations', 'Event operations', [
          item('checkin', 'Check-in'),
          item('issues', 'Report an issue'),
        ]),
        group('info', 'Help and information', [
          item('helpdesk', 'Helpdesk'),
          item('guidebook', 'Guidebook'),
          item('announcements', 'Announcements'),
        ]),
      ];
  }
}
