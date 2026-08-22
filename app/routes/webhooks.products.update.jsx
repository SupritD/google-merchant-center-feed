import { authenticate } from "../shopify.server";
import { syncQueue } from "../services/queue.server";

export const action = async ({ request }) => {
  const { topic, shop, session, admin, payload } = await authenticate.webhook(request);

  console.log(`[Webhook] Received ${topic} for ${shop}`);

  // We only care about product updates if we have an active session/admin to fetch the data
  if (session && admin) {
    // The payload contains the product ID. 
    // inventory_levels/update payload is different, but we can extract the product_id if needed.
    // For simplicity, we assume payload.id is the product ID or we extract it.
    let productId = payload.id;

    if (productId) {
      // Queue the background job so we can return 200 OK immediately
      await syncQueue.add('single-sync', { shop, productId });
    }
  }

  // Always return a 200 response to acknowledge receipt of the webhook
  return new Response();
};
