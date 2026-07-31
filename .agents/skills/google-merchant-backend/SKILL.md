---
name: google-merchant-backend
description: Backend logic, database schema, and API integrations for the Google Merchant Center Shopify App (Stage 1).
---
# Google Merchant Center - Backend Skill (Stage 1)

This skill covers the backend architecture, Prisma schema, webhooks, and API integrations for Stage 1 (Core MVP) of the Google Merchant Center app.

## Database Schema (Prisma)
Implement the following tables required for Stage 1 in `prisma/schema.prisma`. *Note: `shops` and `users` concepts are handled by standard Shopify session management.*

```prisma
// Link a shop to their Google Account OAuth tokens
model GoogleAccount {
  id           String   @id @default(uuid())
  shop         String   @unique
  accessToken  String
  refreshToken String
  tokenExpiry  DateTime
  createdAt    DateTime @default(now())
  updatedAt    DateTime @updatedAt
}

// Configuration for various Google services
model MerchantAccount {
  id                  String   @id @default(uuid())
  shop                String   @unique
  merchantCenterId    String?
  adsAccountId        String?
  analyticsPropertyId String?
  youtubeChannelId    String?
}

// Local cache of Shopify products to track sync status
model ProductCache {
  id              String   @id @default(uuid())
  shop            String
  shopifyId       String
  title           String
  status          String   // e.g., PENDING, SYNCED, FAILED
  lastSyncError   String?
  @@unique([shop, shopifyId])
}

// Detailed product status matching GMC diagnostics
model ProductStatus {
  id              String   @id @default(uuid())
  shop            String
  shopifyId       String
  approvalStatus  String   // APPROVED, DISAPPROVED, PENDING
  issues          String?  // JSON string of issues from GMC
  @@unique([shop, shopifyId])
}

// App configurations
model AppSettings {
  id              String   @id @default(uuid())
  shop            String   @unique
  autoSyncEnabled Boolean  @default(true)
}

// Configuration for the feed generation
model FeedSettings {
  id              String   @id @default(uuid())
  shop            String   @unique
  defaultCurrency String   @default("USD")
  targetCountry   String   @default("US")
}

// Track bulk sync operations
model SyncJob {
  id              String   @id @default(uuid())
  shop            String
  status          String   // IN_PROGRESS, COMPLETED, FAILED
  totalItems      Int
  completedItems  Int      @default(0)
  createdAt       DateTime @default(now())
}

// Detailed logs for individual operations/errors
model SyncLog {
  id              String   @id @default(uuid())
  shop            String
  level           String   // INFO, ERROR, WARNING
  message         String
  details         String?
  createdAt       DateTime @default(now())
}
```

## APIs & Integrations
1. **Shopify Admin GraphQL API**: Use `@shopify/shopify-app-remix` to authenticate and query product data from the merchant's store.
2. **Google Merchant API (`@googleapis/content`)**: Used to insert products, update inventory/prices, and fetch product approval statuses/diagnostics.
3. **Google Ads API & Google Analytics API**: Used in the backend to fetch account lists during the onboarding process and establish connections.

## Webhook Architecture
Register the following webhooks in `shopify.server.ts` and handle them in `app/routes/webhooks.tsx`:

- **Product Lifecycle**:
  - `PRODUCTS_CREATE` & `PRODUCTS_UPDATE`: Upsert the product in `ProductCache` and push changes to Google Merchant API.
  - `PRODUCTS_DELETE`: Remove the product from `ProductCache` and delete from Google Merchant API.
- **Inventory & Pricing**:
  - `INVENTORY_LEVELS_UPDATE`: Fetch the updated inventory/price and update Google Merchant API immediately.
- **Collections**:
  - `COLLECTIONS_UPDATE`: Re-evaluate any products within the collection if collection-based feed rules apply (Basic feed logic).
- **App Lifecycle**:
  - `APP_UNINSTALLED`: Clean up database records (delete OAuth tokens and shop data).

## Sync Mechanisms
1. **Real-time**: Triggered via Webhooks.
2. **Manual Sync**: Triggered from the UI. Create a backend route to process a batch of products and log progress to `SyncJob`.
3. **Automatic Scheduled Sync**: Implement a cron job or scheduled task (using an external service or long-running worker if needed) to run a full reconciliation sync periodically.
