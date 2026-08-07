import { Page, Layout, Card, Text, BlockStack, List, Badge, InlineStack, Icon } from "@shopify/polaris";
import { CheckIcon, AlertTriangleIcon } from "@shopify/polaris-icons";
import { useLoaderData } from "react-router";
import { authenticate } from "../shopify.server";
import prisma from "../db.server";

export const loader = async ({ request }) => {
  const { session } = await authenticate.admin(request);
  
  // Fetch Google OAuth status
  const token = await prisma.oAuthToken.findUnique({
    where: { shop: session.shop }
  });

  return {
    shop: session.shop,
    scopes: session.scope.split(','),
    googleConnected: !!token,
    tokenExpiry: token ? token.tokenExpiry : null
  };
};

export default function PermissionsPage() {
  const { shop, scopes, googleConnected, tokenExpiry } = useLoaderData();

  return (
    <Page title="Permissions & Access">
      <Layout>
        <Layout.Section>
          <BlockStack gap="500">
            
            <Card>
              <BlockStack gap="400">
                <InlineStack align="space-between">
                  <Text as="h2" variant="headingMd">Shopify Scopes</Text>
                  <Badge tone="success">Granted</Badge>
                </InlineStack>
                <Text as="p" tone="subdued">
                  The following access scopes have been granted by {shop} during installation:
                </Text>
                <List type="bullet">
                  {scopes.map(scope => (
                    <List.Item key={scope}>{scope}</List.Item>
                  ))}
                </List>
              </BlockStack>
            </Card>

            <Card>
              <BlockStack gap="400">
                <InlineStack align="space-between">
                  <Text as="h2" variant="headingMd">Google Integrations</Text>
                  {googleConnected ? (
                    <Badge tone="success" icon={CheckIcon}>Connected</Badge>
                  ) : (
                    <Badge tone="critical" icon={AlertTriangleIcon}>Not Connected</Badge>
                  )}
                </InlineStack>
                
                {googleConnected ? (
                  <BlockStack gap="200">
                    <Text as="p">
                      <strong>Google Account:</strong> Successfully linked via OAuth.
                    </Text>
                    <Text as="p">
                      <strong>Permissions:</strong> Content API for Shopping (Manage your product listings and accounts for Google Shopping).
                    </Text>
                    {tokenExpiry && (
                      <Text as="p" tone="subdued">
                        Access token expires at {new Date(tokenExpiry).toLocaleString()} (Auto-refreshes in background).
                      </Text>
                    )}
                  </BlockStack>
                ) : (
                  <Text as="p" tone="subdued">
                    You have not yet connected a Google account. Please complete the setup wizard.
                  </Text>
                )}
              </BlockStack>
            </Card>

          </BlockStack>
        </Layout.Section>
      </Layout>
    </Page>
  );
}
