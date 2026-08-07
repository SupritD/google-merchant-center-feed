import prisma from "../db.server";
import { fetchShopifyProducts } from "./shopifyFetcher.server";
import { generateGoogleFeedItem, validateGoogleFeedItem, shouldExcludeProduct } from "./feedGenerator.server";
import { pushToGoogleMerchantCenter } from "./googleMerchant.server";

/**
 * Main engine to process a background sync job.
 * Note: In a real production app, this would be triggered by a worker (like BullMQ).
 * For this Prisma-backed MVP, we simply execute it asynchronously.
 */
export async function runSyncJob(shop, admin, syncJobId) {
  try {
    // 1. Create a SyncHistory record to track progress
    const history = await prisma.syncHistory.create({
      data: {
        shop,
        startTime: new Date(),
        status: 'RUNNING'
      }
    });

    await prisma.syncLog.create({ data: { shop, message: `Started Sync Job ID: ${syncJobId}` } });

    // 2. Fetch Feed Settings
    const feedSettings = await prisma.feedSettings.findUnique({ where: { shop } });
    const currency = feedSettings?.currency || 'USD';
    const merchantId = 'DUMMY_MERCHANT_ID'; // Ideally fetched from MerchantAccount table

    // 3. Paginate through Shopify Products
    let cursor = null;
    let hasNextPage = true;
    let totalProcessed = 0;
    let totalFailed = 0;

    while (hasNextPage) {
      const { products, nextCursor, hasNext } = await fetchShopifyProducts(admin, cursor);
      cursor = nextCursor;
      hasNextPage = hasNext;

      let batchItems = [];

      // 4. Transform and Validate
      for (const product of products) {
        const variantsToSync = feedSettings?.includeVariants === false 
          ? [product.variants.edges[0]] 
          : product.variants.edges;

        for (const variantEdge of variantsToSync) {
          const variant = variantEdge.node;

          if (shouldExcludeProduct(product, variant)) {
            continue;
          }

          // Check if the merchant has manually excluded this product
          const variantId = variant.id.split('/').pop();
          const excludedRecord = await prisma.productCache.findFirst({
            where: { shop, shopifyId: variantId, excluded: true }
          });
          if (excludedRecord) {
            continue;
          }

          const feedItem = generateGoogleFeedItem(product, variant, shop, currency, feedSettings);
          const validation = validateGoogleFeedItem(feedItem);

          if (!validation.isValid) {
            totalFailed++;
            await prisma.failedSyncItem.create({
              data: {
                shop,
                shopifyId: variant.id,
                reason: validation.errors.join(", ")
              }
            });
            continue;
          }

          batchItems.push(feedItem);
        }
      }

      // 5. Push Batch to Google
      if (batchItems.length > 0) {
        await pushToGoogleMerchantCenter(shop, batchItems, merchantId);
        
        // Cache products as SYNCED
        for (const item of batchItems) {
          await prisma.productCache.upsert({
            where: { id: item.offerId },
            update: { status: 'SYNCED', title: item.title },
            create: {
              id: item.offerId,
              shop: shop,
              shopifyId: item.offerId,
              title: item.title,
              status: 'SYNCED'
            }
          });
        }
        totalProcessed += batchItems.length;
      }
    }

    // 6. Complete Job
    await prisma.syncHistory.update({
      where: { id: history.id },
      data: {
        endTime: new Date(),
        status: 'COMPLETED',
        durationMs: new Date().getTime() - history.startTime.getTime()
      }
    });

    await prisma.syncJob.update({
      where: { id: syncJobId },
      data: { status: 'COMPLETED' }
    });

    await prisma.syncLog.create({ 
      data: { shop, message: `Sync Complete: ${totalProcessed} synced, ${totalFailed} failed.` } 
    });

    // 7. Sync Diagnostics from Google
    const { syncGoogleDiagnostics } = await import("./googleMerchant.server.js");
    await syncGoogleDiagnostics(shop, merchantId);

  } catch (error) {
    console.error("Sync Job Error:", error);
    await prisma.syncJob.update({
      where: { id: syncJobId },
      data: { status: 'FAILED' }
    });
    await prisma.syncLog.create({ 
      data: { shop, message: `CRITICAL ERROR: ${error.message}` } 
    });
  }
}

/**
 * Syncs a single product directly to Google Merchant Center (used by webhooks).
 */
export async function runSingleProductSync(shop, admin, productId) {
  try {
    const { fetchSingleShopifyProduct } = await import("./shopifyFetcher.server.js");
    const product = await fetchSingleShopifyProduct(admin, productId);
    
    if (!product) return;

    const feedSettings = await prisma.feedSettings.findUnique({ where: { shop } });
    const currency = feedSettings?.currency || 'USD';
    const merchantId = 'DUMMY_MERCHANT_ID'; 

    let batchItems = [];

    for (const variantEdge of product.variants.edges) {
      const variant = variantEdge.node;

      if (shouldExcludeProduct(product, variant)) {
        continue;
      }

      const feedItem = generateGoogleFeedItem(product, variant, shop, currency);
      const validation = validateGoogleFeedItem(feedItem);

      if (validation.isValid) {
        batchItems.push(feedItem);
      }
    }

    if (batchItems.length > 0) {
      await pushToGoogleMerchantCenter(shop, batchItems, merchantId);
      
      for (const item of batchItems) {
        await prisma.productCache.upsert({
          where: { id: item.offerId },
          update: { status: 'SYNCED', title: item.title },
          create: {
            id: item.offerId,
            shop: shop,
            shopifyId: item.offerId,
            title: item.title,
            status: 'SYNCED'
          }
        });
      }
      await prisma.syncLog.create({ data: { shop, message: `Webhook: Successfully synced product ${productId}` } });
    }
  } catch (error) {
    console.error("Single Sync Error:", error);
    await prisma.syncLog.create({ data: { shop, message: `Webhook Error syncing product ${productId}: ${error.message}` } });
  }
}

/**
 * Handles product deletion webhooks by removing the product from cache and Google.
 */
export async function runSingleProductDelete(shop, productId) {
  try {
    // In a full implementation, you would call the Google Content API to delete the offer(s).
    // The GMC API delete endpoint requires the offerId (which we format as shopify_US_{product}_{variant})
    
    // For now, we just clean up our cache:
    await prisma.productCache.deleteMany({
      where: {
        shop,
        shopifyId: { contains: productId.toString() }
      }
    });

    await prisma.syncLog.create({ data: { shop, message: `Webhook: Product ${productId} deleted.` } });
  } catch (error) {
    console.error("Single Delete Error:", error);
  }
}

/**
 * Syncs only the specified products by their cached IDs (selective sync).
 */
export async function runSelectiveSync(shop, admin, productIds) {
  try {
    const { fetchSingleShopifyProduct } = await import("./shopifyFetcher.server.js");
    const feedSettings = await prisma.feedSettings.findUnique({ where: { shop } });
    const currency = feedSettings?.currency || 'USD';
    const merchantId = 'DUMMY_MERCHANT_ID';

    let batchItems = [];
    let totalProcessed = 0;

    for (const cachedId of productIds) {
      // Look up the cached product to find the Shopify ID
      const cached = await prisma.productCache.findUnique({ where: { id: cachedId } });
      if (!cached || cached.excluded) continue;

      // The shopifyId in our cache is the variant numeric ID.
      // For re-syncing, we reconstruct the Shopify GID and fetch the parent product.
      // In a real implementation, we would store the parent product GID in the cache.
      // For now, we simply re-push the cached data as a feed item.
      const feedItem = {
        offerId: cached.shopifyId,
        title: cached.title,
        description: cached.title,
        availability: 'in_stock',
        link: `https://${shop}/products/${cached.shopifyId}`,
        mobileLink: `https://${shop}/products/${cached.shopifyId}`,
        imageLink: '',
        price: { value: '0.00', currency: currency },
        identifierExists: 'no',
        gtin: '',
        mpn: '',
        brand: shop,
        condition: 'new'
      };

      batchItems.push(feedItem);
    }

    if (batchItems.length > 0) {
      await pushToGoogleMerchantCenter(shop, batchItems, merchantId);
      totalProcessed = batchItems.length;

      for (const item of batchItems) {
        await prisma.productCache.update({
          where: { id: item.offerId },
          data: { status: 'SYNCED' }
        });
      }
    }

    await prisma.syncLog.create({
      data: { shop, message: `Selective Sync: ${totalProcessed} product(s) synced.` }
    });

    return { success: true, totalProcessed };
  } catch (error) {
    console.error("Selective Sync Error:", error);
    await prisma.syncLog.create({
      data: { shop, message: `Selective Sync Error: ${error.message}` }
    });
    return { success: false, error: error.message };
  }
}
