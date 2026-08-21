import prisma from "../db.server";

/**
 * Helper to fetch with exponential backoff for 429 Too Many Requests
 */
async function fetchWithBackoff(url, options, maxRetries = 3) {
  for (let i = 0; i < maxRetries; i++) {
    const response = await fetch(url, options);
    
    if (response.status === 429) {
      const waitTime = Math.pow(2, i) * 1000 + Math.random() * 1000;
      console.warn(`[Rate Limit] HTTP 429 hit. Retrying in ${Math.round(waitTime)}ms...`);
      await new Promise(resolve => setTimeout(resolve, waitTime));
      continue;
    }
    
    return response;
  }
  throw new Error("Max retries exceeded for Google API requests.");
}

/**
 * Helper to get a valid access token, refreshing it if necessary.
 */
async function getValidAccessToken(shop) {
  const tokenRecord = await prisma.oAuthToken.findUnique({ where: { shop } });
  
  if (!tokenRecord) {
    throw new Error("No Google OAuth token found for shop.");
  }

  // Check if token expires within the next 5 minutes
  const now = new Date();
  const expiry = new Date(tokenRecord.tokenExpiry);
  expiry.setMinutes(expiry.getMinutes() - 5);

  if (now > expiry && tokenRecord.refreshToken) {
    console.log(`[Token Refresh] Token expired for ${shop}, refreshing...`);
    try {
      const response = await fetch('https://oauth2.googleapis.com/token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
          client_id: process.env.GOOGLE_CLIENT_ID,
          client_secret: process.env.GOOGLE_CLIENT_SECRET,
          refresh_token: tokenRecord.refreshToken,
          grant_type: 'refresh_token',
        })
      });

      const data = await response.json();

      if (data.error) {
        throw new Error(data.error);
      }

      const newTokenExpiry = new Date(Date.now() + data.expires_in * 1000);

      await prisma.oAuthToken.update({
        where: { shop },
        data: {
          accessToken: data.access_token,
          tokenExpiry: newTokenExpiry
        }
      });

      return data.access_token;
    } catch (error) {
      console.error(`[Token Refresh] Failed to refresh token for ${shop}:`, error);
      throw error;
    }
  }

  return tokenRecord.accessToken;
}

/**
 * Fetches the available Merchant Center accounts for the authenticated user.
 */
export async function fetchMerchantAccounts(shop) {
  try {
    const accessToken = await getValidAccessToken(shop);

    const response = await fetch('https://shoppingcontent.googleapis.com/content/v2.1/users/me/accounts/authinfo', {
      headers: {
        'Authorization': `Bearer ${accessToken}`,
      }
    });

    const data = await response.json();

    if (data.error) {
      throw new Error(data.error.message);
    }

    if (!data.accountIdentifiers || data.accountIdentifiers.length === 0) {
      return [];
    }

    // Extract the valid Merchant Center accounts (ignore MCA aggregators for now)
    const accounts = data.accountIdentifiers
      .filter(id => id.merchantId)
      .map(id => ({
        id: id.merchantId.toString(),
        name: `Merchant Center Account (${id.merchantId})` 
      }));

    return accounts;
  } catch (error) {
    console.error("fetchMerchantAccounts error:", error);
    return [];
  }
}

/**
 * Pushes a batch of products to Google Merchant Center Content API.
 */
export async function pushToGoogleMerchantCenter(shop, items, merchantId, feedSettings) {
  const accessToken = await getValidAccessToken(shop);

  // Google Content API uses "custombatch" for batch operations
  const url = `https://shoppingcontent.googleapis.com/content/v2.1/products/batch`;

  const contentLanguage = feedSettings?.language || 'en';
  const targetCountry = feedSettings?.targetCountry || 'US';

  const allEntries = items.map((item, index) => ({
    batchId: index,
    merchantId: merchantId,
    method: 'insert',
    product: {
      offerId: item.offerId,
      title: item.title,
      description: item.description,
      link: item.link,
      imageLink: item.imageLink,
      contentLanguage: contentLanguage,
      targetCountry: targetCountry,
      channel: 'online',
      availability: item.availability,
      condition: item.condition,
      price: item.price,
      gtin: item.gtin,
      mpn: item.mpn,
      brand: item.brand,
      identifierExists: item.identifierExists,
      ...(item.salePrice ? { salePrice: item.salePrice } : {})
    }
  }));

  const BATCH_SIZE = 500;
  let finalData = { kind: 'content#productsCustomBatchResponse', entries: [] };

  for (let i = 0; i < allEntries.length; i += BATCH_SIZE) {
    const chunk = allEntries.slice(i, i + BATCH_SIZE);
    const payload = { entries: chunk };

    const response = await fetchWithBackoff(url, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    });

    const data = await response.json();
    if (data.entries) {
      finalData.entries.push(...data.entries);
    }
  }

  return finalData;
}

/**
 * Deletes specific products from Google Merchant Center.
 * Used when a merchant excludes products from Google Shopping.
 */
export async function deleteFromGoogleMerchantCenter(shop, offerIds, merchantId, feedSettings) {
  try {
    const accessToken = await getValidAccessToken(shop);

    const contentLanguage = feedSettings?.language || 'en';
    const targetCountry = feedSettings?.targetCountry || 'US';

    // Use custombatch with method 'delete'
    const url = `https://shoppingcontent.googleapis.com/content/v2.1/products/batch`;
    const entries = offerIds.map((offerId, index) => ({
      batchId: index,
      merchantId: merchantId,
      method: 'delete',
      productId: `online:${contentLanguage}:${targetCountry}:${offerId}`
    }));

    const response = await fetchWithBackoff(url, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ entries })
    });

    const data = await response.json();
    return { success: true, data };
  } catch (error) {
    console.error("Failed to delete products from Google:", error);
    return { success: false, error: error.message };
  }
}

/**
 * Fetches the live approval statuses and item-level issues for products from Google Merchant Center.
 */
export async function fetchGoogleProductStatuses(shop, merchantId) {
  try {
    const accessToken = await getValidAccessToken(shop);

    const url = `https://shoppingcontent.googleapis.com/content/v2.1/${merchantId}/productstatuses`;
    const response = await fetchWithBackoff(url, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${accessToken}`
      }
    });

    const data = await response.json();
    return data;
  } catch (error) {
    console.error("Failed to fetch product statuses:", error);
    return { resources: [] };
  }
}

/**
 * Syncs the fetched diagnostic statuses back into the Prisma database.
 */
export async function syncGoogleDiagnostics(shop, merchantId) {
  try {
    const statuses = await fetchGoogleProductStatuses(shop, merchantId);
    
    if (!statuses || !statuses.resources) return;

    let totalIssues = [];

    for (const item of statuses.resources) {
      // Find the main shopping destination status
      const shoppingStatus = item.destinationStatuses?.find(d => d.destination === 'Shopping');
      const status = shoppingStatus ? shoppingStatus.status.toUpperCase() : 'PENDING';
      
      // Extract the numeric offer ID from the Google Product ID (e.g. online:en:US:12345 -> 12345)
      const offerId = item.productId.split(':').pop();

      // Upsert ProductStatus
      await prisma.productStatus.upsert({
        where: { id: offerId },
        update: { approvalStatus: status },
        create: {
          id: offerId,
          shop: shop,
          shopifyId: offerId,
          approvalStatus: status
        }
      });

      // Collect issues
      if (item.itemLevelIssues && item.itemLevelIssues.length > 0) {
        for (const issue of item.itemLevelIssues) {
          totalIssues.push({
            productId: item.productId,
            title: item.title,
            issue: issue.description,
            detail: issue.detail
          });
        }
      }
    }

    // Save aggregated issues to MerchantDiagnostic for the dashboard to read
    if (totalIssues.length > 0) {
      await prisma.merchantDiagnostic.deleteMany({ where: { shop } });
      await prisma.merchantDiagnostic.create({
        data: {
          shop,
          issues: JSON.stringify(totalIssues)
        }
      });
    }

  } catch (error) {
    console.error("Failed to sync Google diagnostics:", error);
  }
}
