# Google Merchant Center Feed Project Analysis

## 1. Project Overview & How It Works
This project is a Shopify app built using React Router (as per the Shopify App Template). Its primary goal is to synchronize a merchant's Shopify products with their Google Merchant Center (GMC) account.

### **Core Architecture:**
1.  **Frontend (React Router):** Provides a dashboard for the merchant to connect their Google Account, configure feed settings (country, language, currency), view product sync statuses, and manually trigger syncs.
2.  **Database (Prisma + MySQL):** Stores Shopify session data, Google OAuth tokens, app settings, and caches product synchronization states (`ProductCache`, `ProductStatus`, `MerchantDiagnostic`).
3.  **Background Jobs (BullMQ + Redis):** A separate worker process (`worker.js`) handles heavy lifting. The `sync-jobs` queue processes full store synchronizations asynchronously to avoid blocking the web server and hitting timeouts.
4.  **Services:**
    *   `shopifyFetcher.server.js`: Connects to Shopify's GraphQL API to pull products with pagination.
    *   `feedGenerator.server.js`: Transforms Shopify product/variant data into Google Content API feed JSON structures.
    *   `googleMerchant.server.js`: Handles Google OAuth token refreshing, batch pushing products to Google, and fetching diagnostic issues.
    *   `syncQueue.server.js`: The orchestrator that loops through Shopify products, validates them, and pushes them in batches to Google.
5.  **Webhooks:** The app listens for Shopify webhooks (like `products/update`, `products/delete`) to keep individual products in sync with Google in near real-time without requiring a full manual sync.

---

## 2. Identified Loopholes and Critical Issues

> [!WARNING]
> Several critical issues were found in the current implementation that will cause data corruption, sync failures, or logical errors if deployed.

### A. Destructive Data Overwrite in Selective Sync
**Location:** `app/services/syncQueue.server.js` -> `runSelectiveSync`
**Issue:** When a merchant chooses to re-sync specific cached products, the function reconstructs the feed item from the local cache. However, it hardcodes critical attributes to empty or zero values:
```javascript
price: { value: '0.00', currency: currency },
imageLink: '',
availability: 'in_stock',
gtin: '', mpn: ''
```
**Impact:** If triggered, this will overwrite the merchant's actual product data in Google Merchant Center with $0.00 prices and blank images, causing instant account suspension or massive pricing errors.

### B. Google Content API Batch Limits
**Location:** `app/services/syncQueue.server.js` & `googleMerchant.server.js`
**Issue:** The app fetches a page of products from Shopify, processes them into an array of `batchItems`, and pushes the entire array to Google's `custombatch` endpoint. 
**Impact:** Google's `custombatch` endpoint has a strict limit of **1,000 entries per request**. If a Shopify store has products with many variants and the page size yields > 1000 items, the entire batch request will fail with an API error. The payload must be chunked.

### C. Mismatched Database ID References
**Location:** `prisma/schema.prisma` & `googleMerchant.server.js`
**Issue:** 
- `ProductCache` uses the Shopify Variant numeric ID as its primary `id`.
- `syncGoogleDiagnostics` fetches product statuses from Google. Google returns `productId` in the format `online:{language}:{country}:{offerId}` (e.g., `online:en:US:12345`).
- The code upserts `ProductStatus` using this exact string as the `id` (`item.productId`).
**Impact:** `ProductStatus` and `ProductCache` records cannot be easily joined or correlated in the UI because they use completely different ID formats for the same product.

### D. Hardcoded Feed Settings 
**Location:** `app/services/googleMerchant.server.js` -> `pushToGoogleMerchantCenter`
**Issue:** Despite having a `FeedSettings` table in the database, the code hardcodes the target country and language:
```javascript
contentLanguage: 'en', // TODO: Get from FeedSettings
targetCountry: 'US',   // TODO: Get from FeedSettings
```
**Impact:** International merchants or merchants targeting non-US markets will have their products rejected by Google, as the feed configuration ignores their actual dashboard settings.

### E. Unimplemented Product Deletion
**Location:** `app/services/syncQueue.server.js` -> `runSingleProductDelete`
**Issue:** When a product is deleted in Shopify, the webhook fires, but the code only deletes the product from the local Prisma cache. It never calls the Google API to delete the offer.
**Impact:** Deleted products will remain active in Google Merchant Center, leading to 404 links and inevitable Google account suspension for mismatching landing pages.

### F. Offline Access Tokens Dependency
**Location:** `worker.js`
**Issue:** The background worker uses `shopify.unauthenticated.admin(shop)` to access the Shopify API.
**Impact:** This method relies on **Offline Access Tokens**. If the Shopify app is configured in the Partner Dashboard to only use Online Access Tokens, the background sync jobs will completely fail to authenticate.

---

## 3. Testing Requirements

To ensure a stable release, the following areas require rigorous testing:

### 1. Scale & Pagination Limits
- **Test:** Sync a store with 5,000+ products and variants.
- **Goal:** Verify that Shopify GraphQL pagination works correctly, and ensure the Google `custombatch` payload is properly chunked to stay under the 1,000 items per request limit.

### 2. Selective Resync (CRITICAL)
- **Test:** Manually trigger a resync for a single product from the sync dashboard.
- **Goal:** Verify that the product is fetched from Shopify accurately and pushed to Google with its actual price, image, and GTIN, rather than the hardcoded $0.00 values.

### 3. Google OAuth & Token Refresh
- **Test:** Connect a Google account, manipulate the `tokenExpiry` in the database to a past date, and run a sync.
- **Goal:** Verify that `fetchWithBackoff` and `getValidAccessToken` successfully use the `refresh_token` to get a new access token without failing the sync job.

### 4. Webhook Lifecycle
- **Test:** Create, update, and delete a product in Shopify while the app is running.
- **Goal:** Ensure webhooks fire correctly. Specifically, verify that deleting a product in Shopify actually removes the offer from Google Merchant Center (once the missing API call is implemented).

### 5. Multi-Currency and Pricing Logic
- **Test:** Sync a product with a `compareAtPrice` greater than `price`, and a product with no `compareAtPrice`.
- **Goal:** Verify that Google receives `price` as the original price and `sale_price` as the discounted price, properly formatted (e.g., `19.99 USD`).

### 6. Background Worker Resilience
- **Test:** Stop the Redis server mid-sync, or simulate a 500 error from Google.
- **Goal:** Ensure BullMQ gracefully handles the failure, moves the job to a failed state, and logs the specific error to `SyncLog` without crashing the main Node.js process.

### 7. Diagnostics Mapping
- **Test:** Push a product missing a required attribute (like an image) to force a Google disapproval. Run the diagnostics fetch.
- **Goal:** Verify the `online:en:US:offerId` correctly maps to the corresponding Shopify product in the dashboard UI despite the ID formatting mismatch.
