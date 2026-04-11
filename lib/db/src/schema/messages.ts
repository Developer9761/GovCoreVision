import { pgTable, serial, text, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { violationsTable } from "./violations";

export const messagesTable = pgTable("messages", {
  id: serial("id").primaryKey(),
  violationId: integer("violation_id").notNull().references(() => violationsTable.id),
  senderType: text("sender_type").notNull().default("officer"),
  recipientPhone: text("recipient_phone").notNull(),
  content: text("content").notNull(),
  sentAt: timestamp("sent_at").notNull().defaultNow(),
  status: text("status").notNull().default("sent"),
});

export const insertMessageSchema = createInsertSchema(messagesTable).omit({ id: true, sentAt: true });
export type InsertMessage = z.infer<typeof insertMessageSchema>;
export type Message = typeof messagesTable.$inferSelect;
