import { Router, type IRouter } from "express";
import { eq, gte, count, sum, sql } from "drizzle-orm";
import { db, leadsTable, conversationsTable, appointmentsTable, quotesTable } from "@workspace/db";
import {
  GetDashboardStatsResponse,
  GetPipelineStatsResponse,
  GetRecentActivityQueryParams,
  GetRecentActivityResponse,
  GetRevenueStatsResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/analytics/dashboard", async (_req, res): Promise<void> => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const startOfMonth = new Date();
  startOfMonth.setDate(1);
  startOfMonth.setHours(0, 0, 0, 0);

  const [totalLeadsRow] = await db.select({ count: count() }).from(leadsTable);
  const [newTodayRow] = await db.select({ count: count() }).from(leadsTable).where(gte(leadsTable.createdAt, today));
  const [openConvRow] = await db.select({ count: count() }).from(conversationsTable).where(eq(conversationsTable.status, "OPEN"));
  const [upcomingApptRow] = await db.select({ count: count() }).from(appointmentsTable)
    .where(eq(appointmentsTable.status, "SCHEDULED"));
  const [pendingQuotesRow] = await db.select({ count: count() }).from(quotesTable).where(eq(quotesTable.status, "SENT"));
  const [totalValueRow] = await db.select({ total: sum(quotesTable.amount) }).from(quotesTable)
    .where(eq(quotesTable.status, "DRAFT"));
  const [wonRow] = await db.select({ count: count() }).from(leadsTable)
    .where(sql`${leadsTable.status} = 'WON' AND ${leadsTable.updatedAt} >= ${startOfMonth}`);

  const allLeads = await db.select({ status: leadsTable.status, score: leadsTable.score }).from(leadsTable);
  const totalLeads = totalLeadsRow.count;
  const wonCount = allLeads.filter(l => l.status === "WON").length;
  const conversionRate = totalLeads > 0 ? Math.round((wonCount / totalLeads) * 100) : 0;
  const avgScore = totalLeads > 0 ? Math.round(allLeads.reduce((s, l) => s + (l.score ?? 0), 0) / totalLeads) : 0;

  const [aiRow] = await db.select({ count: count() }).from(conversationsTable).where(eq(conversationsTable.aiHandled, true));
  const [totalConvRow] = await db.select({ count: count() }).from(conversationsTable);
  const aiHandledPct = totalConvRow.count > 0 ? Math.round((aiRow.count / totalConvRow.count) * 100) : 0;

  res.json(GetDashboardStatsResponse.parse({
    totalLeads,
    newLeadsToday: newTodayRow.count,
    openConversations: openConvRow.count,
    upcomingAppointments: upcomingApptRow.count,
    pendingQuotes: pendingQuotesRow.count,
    totalQuoteValue: Number(totalValueRow.total ?? 0),
    wonDealsThisMonth: wonRow.count,
    conversionRate,
    avgLeadScore: avgScore,
    aiHandledPct,
  }));
});

router.get("/analytics/pipeline", async (_req, res): Promise<void> => {
  const statuses = ["NEW", "CONTACTED", "QUALIFIED", "BOOKED", "QUOTE_SENT", "WON", "LOST"];
  const leads = await db.select({ status: leadsTable.status, budget: leadsTable.budget }).from(leadsTable);

  const stats = statuses.map(status => {
    const group = leads.filter(l => l.status === status);
    const value = group.reduce((s, l) => s + Number(l.budget ?? 0), 0);
    return { status, count: group.length, value };
  });

  res.json(GetPipelineStatsResponse.parse(stats));
});

router.get("/analytics/activity", async (req, res): Promise<void> => {
  const parsed = GetRecentActivityQueryParams.safeParse(req.query);
  const limit = parsed.success && parsed.data.limit ? parsed.data.limit : 20;

  const recentLeads = await db
    .select({ id: leadsTable.id, name: leadsTable.name, status: leadsTable.status, channel: leadsTable.channel, createdAt: leadsTable.createdAt })
    .from(leadsTable)
    .orderBy(sql`${leadsTable.createdAt} desc`)
    .limit(limit);

  const activities = recentLeads.map(l => ({
    id: l.id,
    type: "lead_created",
    description: `New lead via ${l.channel}: ${l.name} — Status: ${l.status}`,
    leadName: l.name,
    createdAt: l.createdAt,
  }));

  res.json(GetRecentActivityResponse.parse(activities));
});

router.get("/analytics/revenue", async (_req, res): Promise<void> => {
  const quotes = await db.select({ amount: quotesTable.amount, status: quotesTable.status, createdAt: quotesTable.createdAt }).from(quotesTable);
  const leads = await db.select({ createdAt: leadsTable.createdAt }).from(leadsTable);

  const months: Record<string, { quotedValue: number; wonValue: number; leadCount: number }> = {};

  const getMonth = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;

  quotes.forEach(q => {
    const m = getMonth(q.createdAt);
    if (!months[m]) months[m] = { quotedValue: 0, wonValue: 0, leadCount: 0 };
    months[m].quotedValue += Number(q.amount);
    if (q.status === "ACCEPTED") months[m].wonValue += Number(q.amount);
  });

  leads.forEach(l => {
    const m = getMonth(l.createdAt);
    if (!months[m]) months[m] = { quotedValue: 0, wonValue: 0, leadCount: 0 };
    months[m].leadCount += 1;
  });

  const result = Object.entries(months)
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-6)
    .map(([month, data]) => ({ month, ...data }));

  res.json(GetRevenueStatsResponse.parse(result));
});

export default router;
