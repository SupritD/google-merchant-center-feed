import { authenticate } from "../shopify.server";
import prisma from "../db.server";
import { runSyncJob } from "../services/syncQueue.server";

export const action = async ({ request }) => {
  const { session, admin } = await authenticate.admin(request);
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

  // 2. Trigger the background process asynchronously.
  // Note: We do NOT await this function, allowing the HTTP request to return immediately 
  // while the sync runs in the background. (In a production environment, this would push to a Redis queue).
  runSyncJob(shop, admin, job.id).catch(err => {
    console.error("Background sync failed to start:", err);
  });

  // 3. Return immediately so the UI can show "Sync Started"
  return new Response(JSON.stringify({ success: true, jobId: job.id }), {
    status: 200,
    headers: { "Content-Type": "application/json" }
  });
};
