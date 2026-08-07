import { authenticate } from "../shopify.server";
import { runSingleProductSync } from "../services/syncQueue.server";

export const action = async ({ request }) => {
  const { topic, shop, session, admin, payload } = await authenticate.webhook(request);

  console.log(`[Webhook] Received ${topic} for ${shop}`);

  // We only care about product updates if we have an active session/admin to fetch the data
  if (session && admin) {
    // The payload contains the product ID. 
    // inventory_levels/update payload is different, but we can extract the product_id if needed.
    // For simplicity, we assume payload.id is the product ID or we extract it.
    let productId = payload.id;
    if (topic === "inventory_levels/update") {
       // Typically inventory level webhook doesn't directly give productId, but we'll try
       // Actually, we can just log it for now since inventory fetching is complex without full GraphQL mapping.
       console.log("Inventory update:", payload);
    }

    if (productId) {
      // Fire and forget the sync job so we can return 200 OK immediately
      runSingleProductSync(shop, admin, productId).catch(console.error);
    }
  }

  // Always return a 200 response to acknowledge receipt of the webhook
  return new Response();
};
