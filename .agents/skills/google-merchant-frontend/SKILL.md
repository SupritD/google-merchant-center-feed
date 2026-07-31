---
name: google-merchant-frontend
description: Frontend guidelines and UI architecture for the Google Merchant Center Shopify App (Stage 1).
---
# Google Merchant Center - Frontend Skill (Stage 1)

This skill covers the frontend implementation details for the Stage 1 (Core MVP) Google Merchant Center app built with React Router/Remix and Shopify Polaris.

## Design Philosophy
> **Do not replicate the official Google & YouTube app UI.** Create an original information architecture, navigation, component library, branding, icons, spacing, color palette, typography, and workflow. Focus on a dashboard-first experience with analytics, health scores, quick actions, and customizable widgets.

## Stage 1 Pages Architecture

The UI is built within the `app/routes` directory.

1. **Dashboard (`app._index.tsx`)**:
   - The primary landing page.
   - Must feature a unique dashboard-first experience.
   - Include widgets for: Sync Health, Error summaries, and Quick Actions (e.g., "Force Sync", "View Diagnostics").

2. **Onboarding Wizard**:
   - A multi-step flow for new users to connect all required accounts sequentially.
   - Steps: Google Account -> Merchant Center -> Ads -> Analytics -> YouTube.

3. **Connection Pages**:
   - Individual settings pages to manage connections post-onboarding.
   - `app.settings.google.tsx`: Google Account Connection
   - `app.settings.gmc.tsx`: Merchant Center Connection
   - `app.settings.ads.tsx`: Google Ads Connection
   - `app.settings.analytics.tsx`: Google Analytics Connection
   - `app.settings.youtube.tsx`: YouTube Shopping Connection

4. **Product Management**:
   - `app.products.tsx`: Lists all products from `products_cache` with their current sync status.
   - Include a detailed view for `Product Status` and `Merchant Center diagnostics`.

5. **Marketing**:
   - `app.marketing.tsx`: Interface to manage `Marketing / Performance Max` connections and basic settings.
   - `app.tracking.tsx`: Interface for `Conversion Tracking` and Google tag setup.

6. **System**:
   - `app.settings.tsx`: General `Settings`.
   - `app.diagnostics.tsx`: View `Diagnostics` and `sync_logs`.

## Component Strategy
- Utilize Shopify Polaris for foundational elements (Buttons, Layouts, DataTables, Modals) to maintain standard Shopify admin accessibility and behavior.
- Build custom UI components on top of Polaris to achieve the required "original branding and dashboard-first experience." Do not stick strictly to basic Polaris cards if a more rich dashboard widget can be built.
- Handle state using React Router/Remix standard loaders and actions. Use `useSubmit` and `useFetcher` for seamless API interactions without full page reloads.
