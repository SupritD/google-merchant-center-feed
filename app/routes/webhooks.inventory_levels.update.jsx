import { authenticate } from "../shopify.server";
import { runInventoryUpdateSync } from "../services/syncQueue.server";

export const action = async ({ request }) => {
  const { shop, payload, admin } = await authenticate.webhook(request);
  
  if (payload.inventory_item_id) {
    await runInventoryUpdateSync(shop, admin, payload.inventory_item_id);
  }

  return new Response();
};
