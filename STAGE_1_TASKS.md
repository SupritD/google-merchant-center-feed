# Stage 1 - Core MVP Checklist

Use this checklist to track the development progress of all Stage 1 requirements as defined by the refined roadmap.

## 1. Database Tables (Prisma Models)
- [x] **shops** & **users** (Shopify app template)
- [x] **google_accounts**
- [x] **merchant_accounts**
- [x] **products_cache**
- [x] **product_status**
- [x] **feed_settings**
- [x] **sync_jobs**
- [x] **sync_logs**
- [x] **app_settings**
- [x] **oauth_tokens** (Encrypted Google refresh/access tokens)
- [x] **sync_history** (Start time, end time, status, duration)
- [x] **failed_sync_items** (Products that failed and why)
- [x] **feed_excluded_products** (Products excluded from the feed)
- [x] **merchant_diagnostics** (Cache of GMC diagnostics/issues)

## 2. APIs & Connections
- [x] **Shopify Admin GraphQL API**
- [x] **Google Merchant API**
- [x] **Shopify OAuth**
- [x] **Google OAuth**
- [x] **Shopify Webhooks**

## 3. Webhooks
- [x] **products/create**
- [x] **products/update**
- [x] **products/delete**
- [x] **inventory_levels/update**
- [x] **collections/update**
- [x] **app/uninstalled**
- [x] *Optional:* `product_listings/update`, `locations/update`, `markets/update`

## 4. Core Features & Background Jobs
- [x] **Merchant Account Selection** (Handle multiple MC accounts)
- [x] **Token Refresh** (Automatic Google OAuth token refresh)
- [x] **Product, Inventory & Price Sync**
- [x] **Feed Generation & Validation**
  - Validation rules: missing title, description, image, price, availability, brand, GTIN
- [x] **Product Inclusion / Exclusion Rules**
  - Exclude drafts, archived, products without images
- [x] **Sync Mechanisms**
  - Manual sync, Scheduled sync
  - Sync Progress states (Queued, Running, Completed, Failed)
  - Retry Failed Products
- [x] **Product Approval Status & Diagnostics**
- [x] **Background Jobs**
  - Sync Queue Worker
  - Product Feed Generator
  - Inventory Sync Worker
  - Price Sync Worker
  - Token Refresh Job
  - Scheduled Sync Job

## 5. Frontend Pages (Remix Routes)
- [x] **Dashboard**: Widgets for Connected Store/MC, Total/Synced/Pending/Approved/Disapproved Products, Last Sync, Sync Status, Quick Sync Button.
- [x] **Setup Wizard**: Steps: Connect Shopify, Connect Google, Select MC, Configure Feed, Choose Products, First Sync, View Diagnostics.
- [x] **Products**: Product management screen.
- [x] **Feed Settings**: Country, Language, Target Country, Currency, Feed Name, Automatic Sync.
- [x] **Sync Center**: Running sync, Progress, Retry, Cancel, Last sync.
- [x] **Activity Logs**: Detailed system logs.
- [x] **Permissions UI**: Display Shopify Scopes and Google Permissions.
