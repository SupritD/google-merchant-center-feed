import { Link, Outlet, useLoaderData, useRouteError } from "react-router";
import { boundary } from "@shopify/shopify-app-react-router/server";
import { AppProvider } from "@shopify/shopify-app-react-router/react";
import { NavMenu } from "@shopify/app-bridge-react";
import { AppProvider as PolarisAppProvider } from "@shopify/polaris";
import polarisStyles from "@shopify/polaris/build/esm/styles.css?url";
import enTranslations from "@shopify/polaris/locales/en.json";
import { authenticate } from "../shopify.server";

export const links = () => [{ rel: "stylesheet", href: polarisStyles }];

export const loader = async ({ request }) => {
  await authenticate.admin(request);
  const url = new URL(request.url);

  // eslint-disable-next-line no-undef
  return { 
    apiKey: process.env.SHOPIFY_API_KEY || "",
    pathname: url.pathname
  };
};

export default function App() {
  const { apiKey, pathname } = useLoaderData();
  const isSetup = pathname.startsWith("/app/setup");

  return (
    <AppProvider embedded apiKey={apiKey}>
      <PolarisAppProvider i18n={enTranslations}>
        {!isSetup && (
          <NavMenu>
            <Link to="/app" rel="home">Dashboard</Link>
            <Link to="/app/products">Products</Link>
            <Link to="/app/sync">Sync Center</Link>
            <Link to="/app/settings/feed">Feed Settings</Link>
            <Link to="/app/permissions">Permissions</Link>
            <Link to="/app/logs">Activity Logs</Link>
          </NavMenu>
        )}
        <Outlet />
      </PolarisAppProvider>
    </AppProvider>
  );
}

// Shopify needs React Router to catch some thrown responses, so that their headers are included in the response.
export function ErrorBoundary() {
  return boundary.error(useRouteError());
}

export const headers = (headersArgs) => {
  return boundary.headers(headersArgs);
};
