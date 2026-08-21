import { authenticate } from "../shopify.server";
import prisma from "../db.server";
import { deleteFromGoogleMerchantCenter } from "../services/googleMerchant.server";

export const action = async ({ request }) => {
  const { session } = await authenticate.admin(request);
  const shop = session.shop;

  if (request.method !== "POST") {
    return new Response("Method Not Allowed", { status: 405 });
  }

  const body = await request.json();
  const { productIds, action } = body;

  if (!productIds || !Array.isArray(productIds) || productIds.length === 0) {
    return new Response(JSON.stringify({ error: "No product IDs provided" }), {
      status: 400,
      headers: { "Content-Type": "application/json" }
    });
  }

  if (action === "exclude") {
    // Mark products as excluded in our database
    for (const id of productIds) {
      await prisma.productCache.update({
        where: { id },
        data: { excluded: true, status: 'EXCLUDED' }
      });
    }

    // Collect the shopifyIds (offerIds) for the Google DELETE call
    const products = await prisma.productCache.findMany({
      where: { id: { in: productIds } }
    });
    const offerIds = products.map(p => p.shopifyId);

    const merchantAccount = await prisma.merchantAccount.findUnique({ where: { shop } });
    if (merchantAccount?.merchantCenterId) {
      // Remove from Google Merchant Center
      await deleteFromGoogleMerchantCenter(shop, offerIds, merchantAccount.merchantCenterId);
    }

    await prisma.syncLog.create({
      data: { shop, message: `Excluded ${productIds.length} product(s) from Google Shopping.` }
    });

    return new Response(JSON.stringify({ success: true, action: "excluded", count: productIds.length }), {
      status: 200,
      headers: { "Content-Type": "application/json" }
    });

  } else if (action === "include") {
    // Re-include products
    for (const id of productIds) {
      await prisma.productCache.update({
        where: { id },
        data: { excluded: false, status: 'PENDING' }
      });
    }

    await prisma.syncLog.create({
      data: { shop, message: `Re-included ${productIds.length} product(s) for Google Shopping. They will sync on next Quick Sync.` }
    });

    return new Response(JSON.stringify({ success: true, action: "included", count: productIds.length }), {
      status: 200,
      headers: { "Content-Type": "application/json" }
    });

  } else {
    return new Response(JSON.stringify({ error: "Invalid action. Use 'exclude' or 'include'." }), {
      status: 400,
      headers: { "Content-Type": "application/json" }
    });
  }
};
