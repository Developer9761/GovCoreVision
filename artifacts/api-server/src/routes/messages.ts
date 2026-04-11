import { Router } from "express";
import { db } from "@workspace/db";
import { messagesTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import {
  ListMessagesQueryParams,
  SendMessageBody,
  GetMessageThreadParams,
} from "@workspace/api-zod";

const router = Router();

router.get("/messages", async (req, res): Promise<void> => {
  const parsed = ListMessagesQueryParams.safeParse(req.query);
  const params = parsed.success ? parsed.data : {};

  let messages = await db.select().from(messagesTable).orderBy(desc(messagesTable.sentAt));

  if (params.violationId) {
    messages = messages.filter((m) => m.violationId === params.violationId);
  }

  res.json(messages);
});

router.post("/messages", async (req, res): Promise<void> => {
  const parsed = SendMessageBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const status = "sent";

  const [message] = await db
    .insert(messagesTable)
    .values({
      violationId: parsed.data.violationId,
      recipientPhone: parsed.data.recipientPhone,
      content: parsed.data.content,
      senderType: "officer",
      status,
    })
    .returning();

  res.status(201).json(message);
});

router.get("/messages/:violationId", async (req, res): Promise<void> => {
  const violationId = parseInt(req.params.violationId);
  if (isNaN(violationId)) {
    res.status(400).json({ error: "Invalid violation ID" });
    return;
  }

  const messages = await db
    .select()
    .from(messagesTable)
    .where(eq(messagesTable.violationId, violationId))
    .orderBy(messagesTable.sentAt);

  res.json(messages);
});

export default router;
