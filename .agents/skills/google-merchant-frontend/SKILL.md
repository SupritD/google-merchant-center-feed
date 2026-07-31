---
name: google-merchant-frontend
description: Frontend guidelines and UI architecture for the Google Merchant Center Shopify App (Stage 1).
---
# Google Merchant Center - Frontend Skill (Stage 1 - Refined MVP)

This skill covers the frontend implementation details for the Stage 1 Google Merchant Center app built with React Router/Remix and Shopify Polaris.

## Design Philosophy
> **Do not replicate the official Google & YouTube app UI.** Focus on a dashboard-first experience with analytics, health scores, quick actions, and customizable widgets.

## Stage 1 Pages Architecture

1. **Dashboard (`app._index.tsx`)**:
   - Must feature a unique dashboard-first experience.
   - **Widgets needed:** Connected Store, Connected Merchant Center, Total Products, Synced Products, Pending Products, Approved Products, Disapproved Products, Last Sync, Sync Status, Quick Sync Button.
   - **Permissions Section:** Explicitly list Shopify Scopes (`read_products`, `read_inventory`, `read_locations`) and Google Permissions (Merchant Center, Products, Accounts).

2. **Setup Wizard (`app.setup.tsx`)**:
   - A clear, step-by-step onboarding flow.
   - **Steps:** Connect Shopify -> Connect Google -> Select Merchant Center -> Configure Feed -> Choose Products -> First Sync -> View Diagnostics.

3. **Products (`app.products.tsx`)**:
   - Product management screen. Lists all products with their specific sync status (Approval Status, pending, failed) and Merchant Center diagnostics.

4. **Feed Settings (`app.settings.feed.tsx`)**:
   - A dedicated page for feed configurations.
   - **Fields:** Country, Language, Target Country, Currency, Feed Name, Automatic Sync toggle.

5. **Sync Center (`app.sync.tsx`)**:
   - Real-time operational view.
   - **Shows:** Running sync progress, Queue status, Last sync time.
   - **Actions:** Retry Failed products, Cancel active sync.

6. **Activity Logs (`app.logs.tsx`)**:
   - Detailed system logs, error reports, and historical sync data for troubleshooting.

## Component Strategy
- Utilize Shopify Polaris for foundational elements (Buttons, Layouts, DataTables, Modals).
- Build rich, custom widgets for the Dashboard to elevate the experience above standard list-views.
- Handle state using React Router/Remix loaders and actions. Use `useSubmit` and `useFetcher` for seamless background API interactions (like the Quick Sync button).
