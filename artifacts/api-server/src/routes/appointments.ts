import { Router, type IRouter } from "express";
import { eq, and } from "drizzle-orm";
import { db, appointmentsTable, leadsTable } from "@workspace/db";
import {
  ListAppointmentsQueryParams,
  ListAppointmentsResponse,
  CreateAppointmentBody,
  GetAppointmentParams,
  GetAppointmentResponse,
  UpdateAppointmentParams,
  UpdateAppointmentBody,
  UpdateAppointmentResponse,
  DeleteAppointmentParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/appointments", async (req, res): Promise<void> => {
  const parsed = ListAppointmentsQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const conditions = [];
  if (parsed.data.leadId) conditions.push(eq(appointmentsTable.leadId, parsed.data.leadId));
  if (parsed.data.status) conditions.push(eq(appointmentsTable.status, parsed.data.status));

  const rows = await db
    .select({
      id: appointmentsTable.id,
      leadId: appointmentsTable.leadId,
      leadName: leadsTable.name,
      scheduledAt: appointmentsTable.scheduledAt,
      duration: appointmentsTable.duration,
      type: appointmentsTable.type,
      status: appointmentsTable.status,
      address: appointmentsTable.address,
      notes: appointmentsTable.notes,
      reminderSent: appointmentsTable.reminderSent,
      createdAt: appointmentsTable.createdAt,
    })
    .from(appointmentsTable)
    .leftJoin(leadsTable, eq(appointmentsTable.leadId, leadsTable.id))
    .where(conditions.length ? and(...conditions) : undefined)
    .orderBy(appointmentsTable.scheduledAt);

  res.json(ListAppointmentsResponse.parse(rows));
});

router.post("/appointments", async (req, res): Promise<void> => {
  const parsed = CreateAppointmentBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [appt] = await db.insert(appointmentsTable).values({
    leadId: parsed.data.leadId,
    scheduledAt: new Date(parsed.data.scheduledAt),
    duration: parsed.data.duration ?? 60,
    type: parsed.data.type,
    status: "SCHEDULED",
    address: parsed.data.address,
    notes: parsed.data.notes,
    reminderSent: false,
  }).returning();

  const [lead] = await db.select().from(leadsTable).where(eq(leadsTable.id, appt.leadId));
  res.status(201).json(GetAppointmentResponse.parse({ ...appt, leadName: lead?.name ?? null }));
});

router.get("/appointments/:id", async (req, res): Promise<void> => {
  const params = GetAppointmentParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [appt] = await db.select().from(appointmentsTable).where(eq(appointmentsTable.id, params.data.id));
  if (!appt) {
    res.status(404).json({ error: "Appointment not found" });
    return;
  }

  const [lead] = await db.select().from(leadsTable).where(eq(leadsTable.id, appt.leadId));
  res.json(GetAppointmentResponse.parse({ ...appt, leadName: lead?.name ?? null }));
});

router.patch("/appointments/:id", async (req, res): Promise<void> => {
  const params = UpdateAppointmentParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateAppointmentBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const updateData: Record<string, any> = { ...parsed.data };
  if (parsed.data.scheduledAt) updateData.scheduledAt = new Date(parsed.data.scheduledAt);

  const [appt] = await db
    .update(appointmentsTable)
    .set(updateData)
    .where(eq(appointmentsTable.id, params.data.id))
    .returning();

  if (!appt) {
    res.status(404).json({ error: "Appointment not found" });
    return;
  }

  const [lead] = await db.select().from(leadsTable).where(eq(leadsTable.id, appt.leadId));
  res.json(UpdateAppointmentResponse.parse({ ...appt, leadName: lead?.name ?? null }));
});

router.delete("/appointments/:id", async (req, res): Promise<void> => {
  const params = DeleteAppointmentParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [appt] = await db.delete(appointmentsTable).where(eq(appointmentsTable.id, params.data.id)).returning();
  if (!appt) {
    res.status(404).json({ error: "Appointment not found" });
    return;
  }

  res.sendStatus(204);
});

export default router;
