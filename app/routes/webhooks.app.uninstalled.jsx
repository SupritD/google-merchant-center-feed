import { authenticate } from "../shopify.server";
import prisma from "../db.server";

export const action = async ({ request }) => {
  const { shop, session, topic } = await authenticate.webhook(request);

  console.log(`Received ${topic} webhook for ${shop}`);

  // Webhook requests can trigger multiple times and after an app has already been uninstalled.
  // If this webhook already ran, the session may have been deleted previously.
  if (session) {
    await prisma.session.deleteMany({ where: { shop } });
  }

  // Clean up all background jobs, caches, and settings for this shop
  try {
    await prisma.syncJob.deleteMany({ where: { shop } });
    await prisma.productCache.deleteMany({ where: { shop } });
    await prisma.feedSettings.deleteMany({ where: { shop } });
    await prisma.oAuthToken.deleteMany({ where: { shop } });
  } catch (err) {
    console.error(`Error cleaning up DB for ${shop}:`, err);
  }

  return new Response();
};
