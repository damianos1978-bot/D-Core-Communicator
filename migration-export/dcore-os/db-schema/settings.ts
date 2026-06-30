import { pgTable, serial, text, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const settingsTable = pgTable("settings", {
  id: serial("id").primaryKey(),
  companyName: text("company_name").notNull().default("D-Core Construction"),
  adminPhone: text("admin_phone").notNull().default("+447538001562"),
  adminEmail: text("admin_email"),
  whatsappEnabled: boolean("whatsapp_enabled").notNull().default(true),
  smsEnabled: boolean("sms_enabled").notNull().default(true),
  emailEnabled: boolean("email_enabled").notNull().default(true),
  voiceEnabled: boolean("voice_enabled").notNull().default(false),
  aiEnabled: boolean("ai_enabled").notNull().default(true),
  aiGreeting: text("ai_greeting").default("Hi! I'm the D-Core Construction AI assistant. How can I help you today?"),
  aiQualifyQuestions: text("ai_qualify_questions").default("What type of work are you looking for? What is your budget? When would you like the work to start?"),
  serviceArea: text("service_area").default("London, West London, Middlesex — 20-mile radius from UB5 4SN"),
  businessHoursStart: text("business_hours_start").default("08:00"),
  businessHoursEnd: text("business_hours_end").default("18:00"),
  webhookWhatsapp: text("webhook_whatsapp"),
  webhookSms: text("webhook_sms"),
});

export const insertSettingsSchema = createInsertSchema(settingsTable).omit({ id: true });
export type InsertSettings = z.infer<typeof insertSettingsSchema>;
export type Settings = typeof settingsTable.$inferSelect;
