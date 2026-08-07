import { authenticate } from "../shopify.server";
import { runSelectiveSync } from "../services/syncQueue.server";

export const action = async ({ request }) => {
  const { session, admin } = await authenticate.admin(request);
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

  // Fire and forget
  runSelectiveSync(shop, admin, productIds).catch(err => {
    console.error("Selective sync failed:", err);
  });

  return new Response(JSON.stringify({ success: true, count: productIds.length }), {
    status: 200,
    headers: { "Content-Type": "application/json" }
  });
};
