import { pgTable, serial, text, integer, timestamp, real } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { violationsTable } from "./violations";

export const challansTable = pgTable("challans", {
  id: serial("id").primaryKey(),
  violationId: integer("violation_id").notNull().references(() => violationsTable.id),
  challanNumber: text("challan_number").notNull().unique(),
  vehicleNumber: text("vehicle_number").notNull(),
  ownerName: text("owner_name").notNull().default(""),
  ownerPhone: text("owner_phone").notNull().default(""),
  violationType: text("violation_type").notNull(),
  fineAmount: real("fine_amount").notNull(),
  location: text("location").notNull().default("Traffic Enforcement Zone"),
  officer: text("officer").notNull().default("AI Detection System"),
  status: text("status").notNull().default("pending"),
  qrCodeData: text("qr_code_data").notNull(),
  smsSent: integer("sms_sent").default(0),
  dueDate: timestamp("due_date").notNull(),
  paidAt: timestamp("paid_at"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertChallanSchema = createInsertSchema(challansTable).omit({ id: true, createdAt: true });
export type InsertChallan = z.infer<typeof insertChallanSchema>;
export type Challan = typeof challansTable.$inferSelect;
