import { pgTable, serial, text, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const jobsTable = pgTable("jobs", {
  id: serial("id").primaryKey(),
  videoName: text("video_name").notNull(),
  location: text("location").notNull().default("Traffic Enforcement Zone"),
  status: text("status").notNull().default("processing"),
  totalFramesProcessed: integer("total_frames_processed").default(0),
  vehiclesDetected: integer("vehicles_detected").default(0),
  violationsCount: integer("violations_count").default(0),
  platesFound: integer("plates_found").default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  completedAt: timestamp("completed_at"),
});

export const insertJobSchema = createInsertSchema(jobsTable).omit({ id: true, createdAt: true });
export type InsertJob = z.infer<typeof insertJobSchema>;
export type Job = typeof jobsTable.$inferSelect;
