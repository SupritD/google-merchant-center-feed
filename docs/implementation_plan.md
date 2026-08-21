# Fix Google Merchant Center Feed Sync Issues

This plan outlines the fixes for the 6 critical issues identified in the project audit.

## User Review Required

- **Database Migration**: We will need to add a `productId` column to the `ProductCache` table to properly track which variants belong to which products. This is necessary to correctly handle Shopify product deletion webhooks. We will run `npx prisma db push` to apply this change.

## Proposed Changes

### Database Schema

#### [MODIFY] [schema.prisma](file:///c:/xampp/htdocs/google-merchant-center-feed/prisma/schema.prisma)
- Add `productId String` to the `ProductCache` model so we can query variants by their parent product.

### Shopify Fetcher

#### [MODIFY] [shopifyFetcher.server.js](file:///c:/xampp/htdocs/google-merchant-center-feed/app/services/shopifyFetcher.server.js)
- Add a new helper `fetchShopifyProductByVariantId(admin, variantId)` to allow fetching the actual product data for a specific variant. This will be used by the selective sync feature.

### Google Merchant Service

#### [MODIFY] [googleMerchant.server.js](file:///c:/xampp/htdocs/google-merchant-center-feed/app/services/googleMerchant.server.js)
- **Batch Limits (Issue B)**: Update `pushToGoogleMerchantCenter` to chunk the `items` array into batches of 500 to respect Google's 1,000 items per request limit.
- **Mismatched IDs (Issue C)**: Update `syncGoogleDiagnostics` to extract the correct numeric `offerId` from the Google `productId` string (e.g., `online:en:US:12345` -> `12345`) before upserting into the `ProductStatus` table.
- **Hardcoded Settings (Issue D)**: Update `pushToGoogleMerchantCenter` to accept a `feedSettings` parameter and dynamically use `feedSettings.language` and `feedSettings.targetCountry` instead of hardcoding 'en' and 'US'. Update `deleteFromGoogleMerchantCenter` to also accept `feedSettings` to correctly format the Google `productId`.

### Sync Queue Service

#### [MODIFY] [syncQueue.server.js](file:///c:/xampp/htdocs/google-merchant-center-feed/app/services/syncQueue.server.js)
- **Selective Sync (Issue A)**: Update `runSelectiveSync` to use `fetchShopifyProductByVariantId` to retrieve the actual product data and generate a real feed item, replacing the hardcoded $0.00 zero-data payload.
- **Product Deletion (Issue E)**: Update `runSingleProductDelete` to look up all variants for the deleted product using the new `productId` column, and then call `deleteFromGoogleMerchantCenter` to actually remove them from Google.
- Update `runSyncJob` and `runSingleProductSync` to pass `feedSettings` to Google API calls and save the `productId` to `ProductCache`.

### Background Worker

#### [MODIFY] [worker.js](file:///c:/xampp/htdocs/google-merchant-center-feed/worker.js)
- **Offline Tokens (Issue F)**: Update the worker to fetch the latest session from the Prisma `Session` table and construct a custom GraphQL client using the access token. This ensures background jobs always authenticate successfully regardless of whether the app was configured for online or offline access tokens.

## Verification Plan

### Automated Tests
- Check that the code builds and starts without errors.

### Manual Verification
- Verify that `npx prisma db push` succeeds.
- We will rely on manual code review to ensure the logical loopholes are closed according to the audit's recommendations.
