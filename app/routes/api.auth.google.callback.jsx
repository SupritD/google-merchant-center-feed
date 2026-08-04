import { redirect } from "react-router";
import { authenticate } from "../shopify.server";
import prisma from "../db.server";

export const loader = async ({ request }) => {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const shop = url.searchParams.get("state") || url.searchParams.get("shop");
  const dummyAuth = url.searchParams.get("dummy_auth");

  if (!shop) {
    return new Response("Missing shop parameter", { status: 400 });
  }

  if (dummyAuth) {
    // Save dummy token
    await prisma.oAuthToken.upsert({
      where: { shop },
      update: {
        accessToken: 'dummy_access_token',
        refreshToken: 'dummy_refresh_token',
        tokenExpiry: new Date(Date.now() + 3600 * 1000)
      },
      create: {
        shop,
        accessToken: 'dummy_access_token',
        refreshToken: 'dummy_refresh_token',
        tokenExpiry: new Date(Date.now() + 3600 * 1000)
      }
    });
    
    // Create Google Account record
    await prisma.googleAccount.upsert({
      where: { shop },
      update: {},
      create: { shop }
    });

    return redirect(`/app/settings/feed`);
  }

  // Real OAuth exchange logic
  if (!code) {
    return new Response("No authorization code provided", { status: 400 });
  }

  try {
    const response = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code,
        client_id: process.env.GOOGLE_CLIENT_ID,
        client_secret: process.env.GOOGLE_CLIENT_SECRET,
        redirect_uri: `${process.env.SHOPIFY_APP_URL}/api/auth/google/callback`,
        grant_type: 'authorization_code',
      })
    });

    const data = await response.json();

    if (data.error) {
      console.error("Google OAuth Error:", data.error);
      return new Response("Failed to authenticate with Google", { status: 400 });
    }

    // Save tokens
    await prisma.oAuthToken.upsert({
      where: { shop },
      update: {
        accessToken: data.access_token,
        refreshToken: data.refresh_token || '',
        tokenExpiry: new Date(Date.now() + data.expires_in * 1000)
      },
      create: {
        shop,
        accessToken: data.access_token,
        refreshToken: data.refresh_token || '',
        tokenExpiry: new Date(Date.now() + data.expires_in * 1000)
      }
    });

    await prisma.googleAccount.upsert({
      where: { shop },
      update: {},
      create: { shop }
    });

    // Redirect back to app
    return redirect(`https://${shop}/admin/apps/${process.env.SHOPIFY_API_KEY}/app/settings/feed`);
  } catch (error) {
    console.error(error);
    return new Response("Internal Server Error", { status: 500 });
  }
};
