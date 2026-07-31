# Stage 1 - Core MVP Checklist

Use this checklist to track the development progress of all Stage 1 requirements as defined in the roadmap.

## 1. Database Tables (Prisma Models)
- [ ] **shops** (Handled by Shopify app template)
- [ ] **users** (Handled by Shopify app template)
- [ ] **google_accounts**
- [ ] **merchant_accounts**
- [ ] **products_cache**
- [ ] **product_status**
- [ ] **feed_settings**
- [ ] **sync_jobs**
- [ ] **sync_logs**
- [ ] **app_settings**

## 2. APIs & Connections
- [ ] **Shopify Admin GraphQL API** integration
- [ ] **Google Merchant API** integration
- [ ] **Google Ads API** integration
- [ ] **Google Analytics API** integration
- [ ] **Shopify OAuth** flow (Handled by template)
- [ ] **Google OAuth** flow implementation

## 3. Webhooks
- [ ] **products/create**
- [ ] **products/update**
- [ ] **products/delete**
- [ ] **inventory_levels/update**
- [ ] **collections/update**
- [ ] **app/uninstalled**

## 4. Features & Core Logic
- [ ] Merchant Center linking logic
- [ ] Automatic product sync logic
- [ ] Inventory & price sync logic
- [ ] Basic product feed generation
- [ ] Manual sync trigger
- [ ] Automatic scheduled sync (cron/background job)
- [ ] Product approval status fetching
- [ ] Merchant Center diagnostics fetching
- [ ] Google tag setup (via Web Pixel Extension)
- [ ] Performance Max campaign connection logic

## 5. Frontend Pages (Remix Routes)
- [ ] **Dashboard**: Overview and quick actions
- [ ] **Onboarding Wizard**: Step-by-step setup
- [ ] **Google Account Connection**: Settings page
- [ ] **Merchant Center Connection**: Settings page
- [ ] **Google Ads Connection**: Settings page
- [ ] **Google Analytics Connection**: Settings page
- [ ] **YouTube Shopping Connection**: Settings page
- [ ] **Product Feed**: List of synced products
- [ ] **Product Status**: Detailed approval status for products
- [ ] **Marketing / Performance Max**: Campaign management
- [ ] **Conversion Tracking**: Google tag configuration
- [ ] **Settings**: General app configurations
- [ ] **Diagnostics**: System health and sync logs
