import { redirect } from "react-router";
import { authenticate } from "../shopify.server";

export const loader = async ({ request }) => {
  const { session } = await authenticate.admin(request);
  const shop = session.shop;

  // Placeholder for missing credentials:
  if (!process.env.GOOGLE_CLIENT_ID) {
    // If no credentials are provided in .env, simulate the redirect for prototype testing
    return redirect(`/api/auth/google/callback?shop=${shop}&dummy_auth=true`);
  }

  const clientId = process.env.GOOGLE_CLIENT_ID;
  const redirectUri = `${process.env.SHOPIFY_APP_URL}/api/auth/google/callback`;
  const scopes = [
    'https://www.googleapis.com/auth/content', // Google Merchant Center
    'https://www.googleapis.com/auth/adwords', // Google Ads
    'https://www.googleapis.com/auth/youtube.readonly', // Youtube
    'https://www.googleapis.com/auth/analytics.readonly' // Google Analytics
  ].join(' ');

  const authUrl = new URL('https://accounts.google.com/o/oauth2/v2/auth');
  authUrl.searchParams.append('client_id', clientId);
  authUrl.searchParams.append('redirect_uri', redirectUri);
  authUrl.searchParams.append('response_type', 'code');
  authUrl.searchParams.append('scope', scopes);
  authUrl.searchParams.append('access_type', 'offline');
  authUrl.searchParams.append('prompt', 'consent'); // Force the consent screen to appear
  authUrl.searchParams.append('state', shop); // Pass the shop name to the callback securely

  return redirect(authUrl.toString());
};
