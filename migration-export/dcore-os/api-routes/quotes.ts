import { Router, type IRouter } from "express";
import { eq, and } from "drizzle-orm";
import { db, quotesTable, leadsTable } from "@workspace/db";
import {
  ListQuotesQueryParams,
  ListQuotesResponse,
  CreateQuoteBody,
  GetQuoteParams,
  GetQuoteResponse,
  UpdateQuoteParams,
  UpdateQuoteBody,
  UpdateQuoteResponse,
  DeleteQuoteParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

const parseQuote = (q: typeof quotesTable.$inferSelect & { leadName?: string | null }) => ({
  ...q,
  amount: Number(q.amount),
  vatAmount: q.vatAmount != null ? Number(q.vatAmount) : null,
  leadName: q.leadName ?? null,
});

router.get("/quotes", async (req, res): Promise<void> => {
  const parsed = ListQuotesQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const conditions = [];
  if (parsed.data.leadId) conditions.push(eq(quotesTable.leadId, parsed.data.leadId));
  if (parsed.data.status) conditions.push(eq(quotesTable.status, parsed.data.status));

  const rows = await db
    .select({
      id: quotesTable.id,
      leadId: quotesTable.leadId,
      leadName: leadsTable.name,
      service: quotesTable.service,
      amount: quotesTable.amount,
      vatAmount: quotesTable.vatAmount,
      status: quotesTable.status,
      description: quotesTable.description,
      validUntil: quotesTable.validUntil,
      sentAt: quotesTable.sentAt,
      createdAt: quotesTable.createdAt,
    })
    .from(quotesTable)
    .leftJoin(leadsTable, eq(quotesTable.leadId, leadsTable.id))
    .where(conditions.length ? and(...conditions) : undefined)
    .orderBy(quotesTable.createdAt);

  res.json(ListQuotesResponse.parse(rows.map(r => parseQuote(r))));
});

router.post("/quotes", async (req, res): Promise<void> => {
  const parsed = CreateQuoteBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [quote] = await db.insert(quotesTable).values({
    leadId: parsed.data.leadId,
    service: parsed.data.service,
    amount: String(parsed.data.amount),
    vatAmount: parsed.data.vatAmount != null ? String(parsed.data.vatAmount) : undefined,
    description: parsed.data.description,
    validUntil: parsed.data.validUntil,
    status: "DRAFT",
  }).returning();

  const [lead] = await db.select().from(leadsTable).where(eq(leadsTable.id, quote.leadId));
  res.status(201).json(GetQuoteResponse.parse(parseQuote({ ...quote, leadName: lead?.name ?? null })));
});

router.get("/quotes/:id", async (req, res): Promise<void> => {
  const params = GetQuoteParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [quote] = await db.select().from(quotesTable).where(eq(quotesTable.id, params.data.id));
  if (!quote) {
    res.status(404).json({ error: "Quote not found" });
    return;
  }

  const [lead] = await db.select().from(leadsTable).where(eq(leadsTable.id, quote.leadId));
  res.json(GetQuoteResponse.parse(parseQuote({ ...quote, leadName: lead?.name ?? null })));
});

router.patch("/quotes/:id", async (req, res): Promise<void> => {
  const params = UpdateQuoteParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateQuoteBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const updateData: Record<string, any> = { ...parsed.data };
  if (parsed.data.amount != null) updateData.amount = String(parsed.data.amount);
  if (parsed.data.vatAmount != null) updateData.vatAmount = String(parsed.data.vatAmount);
  if (parsed.data.sentAt) updateData.sentAt = new Date(parsed.data.sentAt);

  const [quote] = await db
    .update(quotesTable)
    .set(updateData)
    .where(eq(quotesTable.id, params.data.id))
    .returning();

  if (!quote) {
    res.status(404).json({ error: "Quote not found" });
    return;
  }

  const [lead] = await db.select().from(leadsTable).where(eq(leadsTable.id, quote.leadId));
  res.json(UpdateQuoteResponse.parse(parseQuote({ ...quote, leadName: lead?.name ?? null })));
});

router.delete("/quotes/:id", async (req, res): Promise<void> => {
  const params = DeleteQuoteParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [quote] = await db.delete(quotesTable).where(eq(quotesTable.id, params.data.id)).returning();
  if (!quote) {
    res.status(404).json({ error: "Quote not found" });
    return;
  }

  res.sendStatus(204);
});

export default router;
