import { authenticate } from "../shopify.server";
import prisma from "../db.server";
import { syncQueue } from "../services/queue.server";

export const action = async ({ request }) => {
  const { session } = await authenticate.admin(request);
  const shop = session.shop;

  if (request.method !== "POST") {
    return new Response("Method Not Allowed", { status: 405 });
  }

  // 1. Create the Sync Job in the database
  const job = await prisma.syncJob.create({
    data: {
      shop,
      status: 'QUEUED'
    }
  });

  // 2. Add job to the BullMQ queue
  await syncQueue.add('sync-job', {
    shop,
    syncJobId: job.id
  });

  // 3. Return immediately so the UI can show "Sync Started"
  return new Response(JSON.stringify({ success: true, jobId: job.id }), {
    status: 200,
    headers: { "Content-Type": "application/json" }
  });
};
