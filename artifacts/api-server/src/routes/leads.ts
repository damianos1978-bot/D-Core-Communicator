import { Router, type IRouter } from "express";
import { eq, ilike, or, and } from "drizzle-orm";
import { db, leadsTable } from "@workspace/db";
import {
  ListLeadsQueryParams,
  CreateLeadBody,
  GetLeadParams,
  GetLeadResponse,
  UpdateLeadParams,
  UpdateLeadBody,
  UpdateLeadResponse,
  DeleteLeadParams,
  QualifyLeadParams,
  QualifyLeadBody,
  QualifyLeadResponse,
  ListLeadsResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

const parseLead = (l: typeof leadsTable.$inferSelect) => ({
  ...l,
  budget: l.budget != null ? Number(l.budget) : null,
});

router.get("/leads", async (req, res): Promise<void> => {
  const parsed = ListLeadsQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const { status, channel, search } = parsed.data;

  const conditions = [];
  if (status) conditions.push(eq(leadsTable.status, status));
  if (channel) conditions.push(eq(leadsTable.channel, channel));
  if (search) {
    conditions.push(
      or(
        ilike(leadsTable.name, `%${search}%`),
        ilike(leadsTable.phone, `%${search}%`)
      )!
    );
  }

  const leads = await db
    .select()
    .from(leadsTable)
    .where(conditions.length ? and(...conditions) : undefined)
    .orderBy(leadsTable.createdAt);

  res.json(ListLeadsResponse.parse(leads.map(parseLead)));
});

router.post("/leads", async (req, res): Promise<void> => {
  const parsed = CreateLeadBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [lead] = await db.insert(leadsTable).values({
    name: parsed.data.name,
    phone: parsed.data.phone,
    email: parsed.data.email,
    address: parsed.data.address,
    postcode: parsed.data.postcode,
    status: parsed.data.status ?? "NEW",
    channel: parsed.data.channel,
    service: parsed.data.service,
    notes: parsed.data.notes,
    budget: parsed.data.budget != null ? String(parsed.data.budget) : undefined,
    score: 0,
  }).returning();

  res.status(201).json(GetLeadResponse.parse(parseLead(lead)));
});

router.get("/leads/:id", async (req, res): Promise<void> => {
  const params = GetLeadParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [lead] = await db.select().from(leadsTable).where(eq(leadsTable.id, params.data.id));
  if (!lead) {
    res.status(404).json({ error: "Lead not found" });
    return;
  }

  res.json(GetLeadResponse.parse(parseLead(lead)));
});

router.patch("/leads/:id", async (req, res): Promise<void> => {
  const params = UpdateLeadParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateLeadBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const updateData: Record<string, any> = { ...parsed.data, updatedAt: new Date() };
  if (parsed.data.budget != null) updateData.budget = String(parsed.data.budget);

  const [lead] = await db
    .update(leadsTable)
    .set(updateData)
    .where(eq(leadsTable.id, params.data.id))
    .returning();

  if (!lead) {
    res.status(404).json({ error: "Lead not found" });
    return;
  }

  res.json(UpdateLeadResponse.parse(parseLead(lead)));
});

router.delete("/leads/:id", async (req, res): Promise<void> => {
  const params = DeleteLeadParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [lead] = await db.delete(leadsTable).where(eq(leadsTable.id, params.data.id)).returning();
  if (!lead) {
    res.status(404).json({ error: "Lead not found" });
    return;
  }

  res.sendStatus(204);
});

router.post("/leads/:id/qualify", async (req, res): Promise<void> => {
  const params = QualifyLeadParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = QualifyLeadBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const responses = parsed.data.responses as Record<string, string>;
  let score = 20;
  if (responses.service) score += 20;
  if (responses.budget && Number(responses.budget) > 5000) score += 20;
  if (responses.timeline === "asap" || responses.timeline === "1month") score += 20;
  if (responses.location) score += 20;
  score = Math.min(100, score);

  const aiSummary = `Interested in: ${responses.service || "unspecified"}. Budget: £${responses.budget || "TBD"}. Timeline: ${responses.timeline || "TBD"}. Location: ${responses.location || "TBD"}.`;

  const [lead] = await db
    .update(leadsTable)
    .set({ score, aiSummary, status: "QUALIFIED", updatedAt: new Date() })
    .where(eq(leadsTable.id, params.data.id))
    .returning();

  if (!lead) {
    res.status(404).json({ error: "Lead not found" });
    return;
  }

  res.json(QualifyLeadResponse.parse(parseLead(lead)));
});

export default router;
