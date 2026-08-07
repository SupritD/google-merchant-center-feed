import { authenticate } from "../shopify.server";
import { runSingleProductDelete } from "../services/syncQueue.server";

export const action = async ({ request }) => {
  const { topic, shop, payload } = await authenticate.webhook(request);

  console.log(`[Webhook] Received ${topic} for ${shop}`);

  const productId = payload.id;
  if (productId) {
    // Fire and forget
    runSingleProductDelete(shop, productId).catch(console.error);
  }

  return new Response();
};
