import { authenticate } from "../shopify.server";
import { syncQueue } from "../services/queue.server";

export const action = async ({ request }) => {
  const { topic, shop, payload } = await authenticate.webhook(request);

  console.log(`[Webhook] Received ${topic} for ${shop}`);

  const productId = payload.id;
  if (productId) {
    // Queue the background job
    await syncQueue.add('single-delete', { shop, productId });
  }

  return new Response();
};
