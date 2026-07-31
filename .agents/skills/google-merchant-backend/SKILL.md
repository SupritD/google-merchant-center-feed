---
name: google-merchant-backend
description: Backend logic, database schema, and API integrations for the Google Merchant Center Shopify App (Stage 1).
---
# Google Merchant Center - Backend Skill (Stage 1 - Refined MVP)

This skill covers the backend architecture, Prisma schema, webhooks, and background jobs for Stage 1 of the app.

## Database Schema (Prisma)
Implement the following tables required for Stage 1 in `prisma/schema.prisma`.

```prisma
// Google Account & OAuth
model GoogleAccount {
  id           String   @id @default(uuid())
  shop         String   @unique
  // Connected via relations to oauth_tokens
}

model OAuthToken {
  id           String   @id @default(uuid())
  shop         String   @unique
  accessToken  String
  refreshToken String
  tokenExpiry  DateTime // Used for Token Refresh Job
}

model MerchantAccount {
  id               String   @id @default(uuid())
  shop             String   @unique
  merchantCenterId String?
}

// Product Sync Management
model ProductCache {
  id              String   @id @default(uuid())
  shop            String
  shopifyId       String
  title           String
  status          String   // e.g., PENDING, SYNCED, FAILED
}

model ProductStatus {
  id              String   @id @default(uuid())
  shop            String
  shopifyId       String
  approvalStatus  String   // APPROVED, DISAPPROVED, PENDING
}

model FailedSyncItem {
  id              String   @id @default(uuid())
  shop            String
  shopifyId       String
  reason          String
}

model FeedExcludedProduct {
  id              String   @id @default(uuid())
  shop            String
  shopifyId       String
}

model MerchantDiagnostic {
  id              String   @id @default(uuid())
  shop            String
  issues          String   // JSON payload of account-level issues
}

// Feed Settings & Sync Jobs
model FeedSettings {
  id              String   @id @default(uuid())
  shop            String   @unique
  country         String
  language        String
  currency        String
  targetCountry   String
  feedName        String
  autoSync        Boolean  @default(true)
}

model SyncJob {
  id              String   @id @default(uuid())
  shop            String
  status          String   // QUEUED, RUNNING, COMPLETED, FAILED
}

model SyncHistory {
  id              String   @id @default(uuid())
  shop            String
  startTime       DateTime
  endTime         DateTime?
  status          String
  durationMs      Int?
}

model SyncLog {
  id              String   @id @default(uuid())
  shop            String
  message         String
}
```

## APIs & Integrations
1. **Shopify Admin GraphQL API**: To query product data.
2. **Google Merchant API**: To push products and fetch approval statuses/diagnostics.
3. **OAuth**: Shopify standard OAuth and Google OAuth with automatic token refresh.

## Webhooks
- `products/create`, `products/update`, `products/delete`
- `inventory_levels/update`
- `collections/update`
- `app/uninstalled`
- *(Optional)* `product_listings/update`, `locations/update`, `markets/update`

## Core Logic & Background Jobs
1. **Feed Validation Engine**: Before sending to Google, validate: Missing title, description, image, price, availability, brand, GTIN. If invalid, push to `FailedSyncItem`.
2. **Inclusion/Exclusion Logic**: Exclude drafts, archived, products without images, and products in `FeedExcludedProduct`.
3. **Background Workers** (Requires a queuing mechanism like BullMQ or Remix background processing):
   - **Sync Queue Worker**: Processes batches of products.
   - **Product Feed Generator**: Formats Shopify products to Google format.
   - **Inventory/Price Sync Worker**: Handles lightweight, high-speed price/stock updates.
   - **Token Refresh Job**: Keeps Google OAuth tokens alive.
   - **Scheduled Sync Job**: Triggers full reconciliations.
