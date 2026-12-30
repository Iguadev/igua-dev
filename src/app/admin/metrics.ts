import 'server-only';
import { z } from 'zod';
import type { adminAccess } from '@/features/admin/event-access';

const rankedEvent = z.object({ id: z.uuid(), title: z.string(), count: z.number() });
const dashboardMetrics = z.object({
  accounts: z
    .object({
      total: z.number(),
      current: z.number(),
      previous: z.number(),
      months: z.array(z.object({ month: z.iso.date(), count: z.number() })),
    })
    .nullable(),
  pageViews: z.object({ current: z.number(), firstRecordedOn: z.iso.date().nullable() }).nullable(),
  events: z.object({
    upcoming: z.number(),
    confirmed: z.number(),
    attended: z.number(),
    byConfirmed: z.array(rankedEvent),
    byAttendance: z.array(rankedEvent),
  }),
});

export const periods = ['7', '30', '90'] as const;
const periodCount = z.number().int().nonnegative().nullable();
const comparisonPair = z.tuple([periodCount, periodCount]);
const periodComparison = z.object({
  currentStart: z.iso.date(),
  currentEnd: z.iso.date(),
  previousStart: z.iso.date(),
  previousEnd: z.iso.date(),
  accounts: comparisonPair.nullable(),
  pageViews: comparisonPair.nullable(),
  registrations: comparisonPair,
  attendance: comparisonPair,
});

export async function readComparison(
  access: NonNullable<Awaited<ReturnType<typeof adminAccess>>>,
  days: number,
) {
  const result = await access.client.rpc('admin_period_comparison', { p_days: days });
  if (result.error?.code === 'PGRST202') return null;
  const parsed = periodComparison.safeParse(result.data);
  if (result.error || !parsed.success) throw new Error('Could not load period comparison');
  return parsed.data;
}

export async function readDashboardMetrics(
  access: NonNullable<Awaited<ReturnType<typeof adminAccess>>>,
) {
  const { client, fullAdmin } = access;
  const result = await client.rpc('admin_dashboard_metrics');
  if (result.error?.code !== 'PGRST202') {
    const parsed = dashboardMetrics.safeParse(result.data);
    if (result.error || !parsed.success) throw new Error('Could not load admin dashboard metrics');
    return {
      ...parsed.data,
      accountTotal: parsed.data.accounts?.total ?? null,
      legacySchema: false,
    };
  }

  const [upcoming, confirmed, attended, accounts] = await Promise.all([
    client
      .from('events')
      .select('id', { count: 'exact', head: true })
      .eq('status', 'published')
      .gte('starts_at', new Date().toISOString()),
    client
      .from('event_registrations')
      .select('id', { count: 'exact', head: true })
      .eq('status', 'confirmed'),
    client
      .from('event_registrations')
      .select('id', { count: 'exact', head: true })
      .not('attended_at', 'is', null),
    fullAdmin ? client.from('profiles').select('id', { count: 'exact', head: true }) : null,
  ]);
  if (
    upcoming.error ||
    upcoming.count === null ||
    confirmed.error ||
    confirmed.count === null ||
    attended.error ||
    attended.count === null ||
    (accounts && (accounts.error || accounts.count === null))
  )
    throw new Error('Could not load basic admin dashboard metrics');

  return {
    accounts: null,
    pageViews: null,
    events: {
      upcoming: upcoming.count,
      confirmed: confirmed.count,
      attended: attended.count,
      byConfirmed: [],
      byAttendance: [],
    },
    accountTotal: accounts?.count ?? null,
    legacySchema: true,
  };
}
