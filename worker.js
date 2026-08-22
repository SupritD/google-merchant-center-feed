
import { Worker } from 'bullmq';
import IORedis from 'ioredis';
import { runSyncJob, runSelectiveSync, runSingleProductSync, runSingleProductDelete } from './app/services/syncQueue.server.js';


const connection = new IORedis(process.env.REDIS_URL || 'redis://127.0.0.1:6379', {
  maxRetriesPerRequest: null,
});

console.log("Starting BullMQ Worker for sync-jobs...");

const worker = new Worker('sync-jobs', async (job) => {
  const { shop } = job.data;
  console.log(`Processing job ${job.id} (type: ${job.name}) for shop ${shop}`);
  
  // Use the Prisma session token directly to bypass online/offline token config issues
  const { default: prisma } = await import("./app/db.server.js");
  const session = await prisma.session.findFirst({
    where: { shop },
    orderBy: { expires: 'desc' }
  });

  if (!session && job.name !== 'single-delete') {
    console.log(`[Abort] No session found for shop: ${shop}. App likely uninstalled.`);
    return;
  }

  const admin = {
    graphql: async (query, { variables }) => {
      return await fetch(`https://${shop}/admin/api/2024-07/graphql.json`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Shopify-Access-Token': session?.accessToken
        },
        body: JSON.stringify({ query, variables })
      });
    }
  };
  
  switch(job.name) {
    case 'selective-sync':
      await runSelectiveSync(shop, admin, job.data.productIds);
      break;
    case 'single-sync':
      await runSingleProductSync(shop, admin, job.data.productId);
      break;
    case 'single-delete':
      await runSingleProductDelete(shop, job.data.productId);
      break;
    case 'sync-job':
    default:
      await runSyncJob(shop, admin, job.data.syncJobId);
      break;
  }
}, { connection });

worker.on('completed', (job) => {
  console.log(`Job ${job.id} completed successfully`);
});

worker.on('failed', (job, err) => {
  console.error(`Job ${job.id} failed with error:`, err);
});

// Handle graceful shutdown
const shutdown = async () => {
  console.log("Shutting down worker...");
  await worker.close();
  process.exit(0);
};

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
