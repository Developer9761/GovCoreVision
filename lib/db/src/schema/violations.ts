import { pgTable, serial, text, integer, timestamp, real } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const violationsTable = pgTable("violations", {
  id: serial("id").primaryKey(),
  jobId: integer("job_id"),
  vehicleNumber: text("vehicle_number").notNull(),
  vehicleType: text("vehicle_type").notNull(),
  violationType: text("violation_type").notNull(),
  location: text("location").notNull(),
  ownerName: text("owner_name").notNull().default(""),
  ownerPhone: text("owner_phone").notNull().default(""),
  imageUrl: text("image_url"),
  status: text("status").notNull().default("pending"),
  fineAmount: real("fine_amount").notNull(),
  confidence: real("confidence").default(0.85),
  frameNumber: integer("frame_number").default(0),
  challanIssued: integer("challan_issued").default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertViolationSchema = createInsertSchema(violationsTable).omit({ id: true, createdAt: true });
export type InsertViolation = z.infer<typeof insertViolationSchema>;
export type Violation = typeof violationsTable.$inferSelect;
