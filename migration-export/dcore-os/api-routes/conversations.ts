import { Router, type IRouter } from "express";
import { eq, and } from "drizzle-orm";
import { db, conversationsTable, messagesTable, leadsTable } from "@workspace/db";
import {
  ListConversationsQueryParams,
  ListConversationsResponse,
  CreateConversationBody,
  GetConversationParams,
  GetConversationResponse,
  UpdateConversationParams,
  UpdateConversationBody,
  UpdateConversationResponse,
  ListMessagesParams,
  ListMessagesResponse,
  SendMessageParams,
  SendMessageBody,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/conversations", async (req, res): Promise<void> => {
  const parsed = ListConversationsQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { leadId, channel, status } = parsed.data;
  const conditions = [];
  if (leadId) conditions.push(eq(conversationsTable.leadId, leadId));
  if (channel) conditions.push(eq(conversationsTable.channel, channel));
  if (status) conditions.push(eq(conversationsTable.status, status));

  const rows = await db
    .select({
      id: conversationsTable.id,
      leadId: conversationsTable.leadId,
      leadName: leadsTable.name,
      leadPhone: leadsTable.phone,
      channel: conversationsTable.channel,
      status: conversationsTable.status,
      lastMessage: conversationsTable.lastMessage,
      lastMessageAt: conversationsTable.lastMessageAt,
      unreadCount: conversationsTable.unreadCount,
      aiHandled: conversationsTable.aiHandled,
      createdAt: conversationsTable.createdAt,
      updatedAt: conversationsTable.updatedAt,
    })
    .from(conversationsTable)
    .leftJoin(leadsTable, eq(conversationsTable.leadId, leadsTable.id))
    .where(conditions.length ? and(...conditions) : undefined)
    .orderBy(conversationsTable.updatedAt);

  res.json(ListConversationsResponse.parse(rows));
});

router.post("/conversations", async (req, res): Promise<void> => {
  const parsed = CreateConversationBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [conv] = await db.insert(conversationsTable).values({
    leadId: parsed.data.leadId,
    channel: parsed.data.channel,
    status: "OPEN",
    unreadCount: 0,
    aiHandled: false,
  }).returning();

  const [lead] = await db.select().from(leadsTable).where(eq(leadsTable.id, conv.leadId));

  res.status(201).json({
    ...conv,
    leadName: lead?.name ?? null,
    leadPhone: lead?.phone ?? null,
  });
});

router.get("/conversations/:id", async (req, res): Promise<void> => {
  const params = GetConversationParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [conv] = await db
    .select({
      id: conversationsTable.id,
      leadId: conversationsTable.leadId,
      leadName: leadsTable.name,
      leadPhone: leadsTable.phone,
      channel: conversationsTable.channel,
      status: conversationsTable.status,
      lastMessage: conversationsTable.lastMessage,
      lastMessageAt: conversationsTable.lastMessageAt,
      unreadCount: conversationsTable.unreadCount,
      aiHandled: conversationsTable.aiHandled,
      createdAt: conversationsTable.createdAt,
      updatedAt: conversationsTable.updatedAt,
    })
    .from(conversationsTable)
    .leftJoin(leadsTable, eq(conversationsTable.leadId, leadsTable.id))
    .where(eq(conversationsTable.id, params.data.id));

  if (!conv) {
    res.status(404).json({ error: "Conversation not found" });
    return;
  }

  const messages = await db
    .select()
    .from(messagesTable)
    .where(eq(messagesTable.conversationId, params.data.id))
    .orderBy(messagesTable.createdAt);

  res.json(GetConversationResponse.parse({ ...conv, messages }));
});

router.patch("/conversations/:id", async (req, res): Promise<void> => {
  const params = UpdateConversationParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateConversationBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [conv] = await db
    .update(conversationsTable)
    .set({ ...parsed.data, updatedAt: new Date() })
    .where(eq(conversationsTable.id, params.data.id))
    .returning();

  if (!conv) {
    res.status(404).json({ error: "Conversation not found" });
    return;
  }

  const [lead] = await db.select().from(leadsTable).where(eq(leadsTable.id, conv.leadId));
  res.json(UpdateConversationResponse.parse({ ...conv, leadName: lead?.name ?? null, leadPhone: lead?.phone ?? null }));
});

router.get("/conversations/:conversationId/messages", async (req, res): Promise<void> => {
  const params = ListMessagesParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const messages = await db
    .select()
    .from(messagesTable)
    .where(eq(messagesTable.conversationId, params.data.conversationId))
    .orderBy(messagesTable.createdAt);

  res.json(ListMessagesResponse.parse(messages));
});

router.post("/conversations/:conversationId/messages", async (req, res): Promise<void> => {
  const params = SendMessageParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = SendMessageBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [msg] = await db.insert(messagesTable).values({
    conversationId: params.data.conversationId,
    role: parsed.data.role,
    content: parsed.data.content,
    read: parsed.data.role !== "USER",
  }).returning();

  await db
    .update(conversationsTable)
    .set({
      lastMessage: parsed.data.content.slice(0, 120),
      lastMessageAt: new Date(),
      updatedAt: new Date(),
    })
    .where(eq(conversationsTable.id, params.data.conversationId));

  res.status(201).json(msg);
});

export default router;
