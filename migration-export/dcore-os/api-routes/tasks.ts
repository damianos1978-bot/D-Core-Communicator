import { Router, type IRouter } from "express";
import { eq, and } from "drizzle-orm";
import { db, tasksTable, leadsTable } from "@workspace/db";
import {
  ListTasksQueryParams,
  ListTasksResponse,
  CreateTaskBody,
  UpdateTaskParams,
  UpdateTaskBody,
  UpdateTaskResponse,
  DeleteTaskParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/tasks", async (req, res): Promise<void> => {
  const parsed = ListTasksQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const conditions = [];
  if (parsed.data.leadId) conditions.push(eq(tasksTable.leadId, parsed.data.leadId));
  if (parsed.data.status) conditions.push(eq(tasksTable.status, parsed.data.status));
  if (parsed.data.priority) conditions.push(eq(tasksTable.priority, parsed.data.priority));

  const rows = await db
    .select({
      id: tasksTable.id,
      leadId: tasksTable.leadId,
      leadName: leadsTable.name,
      title: tasksTable.title,
      description: tasksTable.description,
      status: tasksTable.status,
      priority: tasksTable.priority,
      dueAt: tasksTable.dueAt,
      completedAt: tasksTable.completedAt,
      createdAt: tasksTable.createdAt,
    })
    .from(tasksTable)
    .leftJoin(leadsTable, eq(tasksTable.leadId, leadsTable.id))
    .where(conditions.length ? and(...conditions) : undefined)
    .orderBy(tasksTable.createdAt);

  res.json(ListTasksResponse.parse(rows));
});

router.post("/tasks", async (req, res): Promise<void> => {
  const parsed = CreateTaskBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [task] = await db.insert(tasksTable).values({
    leadId: parsed.data.leadId,
    title: parsed.data.title,
    description: parsed.data.description,
    priority: parsed.data.priority,
    dueAt: parsed.data.dueAt ? new Date(parsed.data.dueAt) : undefined,
    status: "TODO",
  }).returning();

  let leadName: string | null = null;
  if (task.leadId) {
    const [lead] = await db.select().from(leadsTable).where(eq(leadsTable.id, task.leadId));
    leadName = lead?.name ?? null;
  }

  res.status(201).json({ ...task, leadName });
});

router.patch("/tasks/:id", async (req, res): Promise<void> => {
  const params = UpdateTaskParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateTaskBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const updateData: Record<string, any> = { ...parsed.data };
  if (parsed.data.dueAt) updateData.dueAt = new Date(parsed.data.dueAt);
  if (parsed.data.completedAt) updateData.completedAt = new Date(parsed.data.completedAt);

  const [task] = await db
    .update(tasksTable)
    .set(updateData)
    .where(eq(tasksTable.id, params.data.id))
    .returning();

  if (!task) {
    res.status(404).json({ error: "Task not found" });
    return;
  }

  let leadName: string | null = null;
  if (task.leadId) {
    const [lead] = await db.select().from(leadsTable).where(eq(leadsTable.id, task.leadId));
    leadName = lead?.name ?? null;
  }

  res.json(UpdateTaskResponse.parse({ ...task, leadName }));
});

router.delete("/tasks/:id", async (req, res): Promise<void> => {
  const params = DeleteTaskParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [task] = await db.delete(tasksTable).where(eq(tasksTable.id, params.data.id)).returning();
  if (!task) {
    res.status(404).json({ error: "Task not found" });
    return;
  }

  res.sendStatus(204);
});

export default router;
