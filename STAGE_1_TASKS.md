# Stage 1 - Core MVP Checklist

Use this checklist to track the development progress of all Stage 1 requirements as defined by the refined roadmap.

## 1. Database Tables (Prisma Models)
- [ ] **shops** & **users** (Shopify app template)
- [ ] **google_accounts**
- [ ] **merchant_accounts**
- [ ] **products_cache**
- [ ] **product_status**
- [ ] **feed_settings**
- [ ] **sync_jobs**
- [ ] **sync_logs**
- [ ] **app_settings**
- [ ] **oauth_tokens** (Encrypted Google refresh/access tokens)
- [ ] **sync_history** (Start time, end time, status, duration)
- [ ] **failed_sync_items** (Products that failed and why)
- [ ] **feed_excluded_products** (Products excluded from the feed)
- [ ] **merchant_diagnostics** (Cache of GMC diagnostics/issues)

## 2. APIs & Connections
- [ ] **Shopify Admin GraphQL API**
- [ ] **Google Merchant API**
- [ ] **Shopify OAuth**
- [ ] **Google OAuth**
- [ ] **Shopify Webhooks**

## 3. Webhooks
- [ ] **products/create**
- [ ] **products/update**
- [ ] **products/delete**
- [ ] **inventory_levels/update**
- [ ] **collections/update**
- [ ] **app/uninstalled**
- [ ] *Optional:* `product_listings/update`, `locations/update`, `markets/update`

## 4. Core Features & Background Jobs
- [ ] **Merchant Account Selection** (Handle multiple MC accounts)
- [ ] **Token Refresh** (Automatic Google OAuth token refresh)
- [ ] **Product, Inventory & Price Sync**
- [ ] **Feed Generation & Validation**
  - Validation rules: missing title, description, image, price, availability, brand, GTIN
- [ ] **Product Inclusion / Exclusion Rules**
  - Exclude drafts, archived, products without images
- [ ] **Sync Mechanisms**
  - Manual sync, Scheduled sync
  - Sync Progress states (Queued, Running, Completed, Failed)
  - Retry Failed Products
- [ ] **Product Approval Status & Diagnostics**
- [ ] **Background Jobs**
  - Sync Queue Worker
  - Product Feed Generator
  - Inventory Sync Worker
  - Price Sync Worker
  - Token Refresh Job
  - Scheduled Sync Job

## 5. Frontend Pages (Remix Routes)
- [ ] **Dashboard**: Widgets for Connected Store/MC, Total/Synced/Pending/Approved/Disapproved Products, Last Sync, Sync Status, Quick Sync Button.
- [ ] **Setup Wizard**: Steps: Connect Shopify, Connect Google, Select MC, Configure Feed, Choose Products, First Sync, View Diagnostics.
- [ ] **Products**: Product management screen.
- [ ] **Feed Settings**: Country, Language, Target Country, Currency, Feed Name, Automatic Sync.
- [ ] **Sync Center**: Running sync, Progress, Retry, Cancel, Last sync.
- [ ] **Activity Logs**: Detailed system logs.
- [ ] **Permissions UI**: Display Shopify Scopes and Google Permissions.
