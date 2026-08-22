import { authenticate } from "../shopify.server";
import { syncQueue } from "../services/queue.server";

export const action = async ({ request }) => {
  const { session } = await authenticate.admin(request);
  const shop = session.shop;

  if (request.method !== "POST") {
    return new Response("Method Not Allowed", { status: 405 });
  }

  const body = await request.json();
  const productIds = body.productIds;

  if (!productIds || !Array.isArray(productIds) || productIds.length === 0) {
    return new Response(JSON.stringify({ error: "No product IDs provided" }), {
      status: 400,
      headers: { "Content-Type": "application/json" }
    });
  }

  // Queue the background job
  await syncQueue.add('selective-sync', { shop, productIds });

  return new Response(JSON.stringify({ success: true, count: productIds.length }), {
    status: 200,
    headers: { "Content-Type": "application/json" }
  });
};
