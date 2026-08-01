import { Page, Layout, Card, Text, BlockStack, InlineGrid, Button, Badge, Divider, List } from "@shopify/polaris";
import { authenticate } from "../shopify.server";

export const loader = async ({ request }) => {
  await authenticate.admin(request);
  return null;
};

export default function Dashboard() {
  return (
    <Page
      title="Dashboard"
      primaryAction={{ content: 'Quick Sync', onAction: () => console.log('Syncing...') }}
    >
      <Layout>
        {/* Account Status */}
        <Layout.Section>
          <Card>
            <BlockStack gap="400">
              <Text as="h2" variant="headingMd">Account Status</Text>
              <InlineGrid columns={{ xs: 1, sm: 2 }} gap="400">
                <BlockStack gap="200">
                  <Text as="h3" variant="headingSm">Shopify Store</Text>
                  <Badge tone="success">Connected</Badge>
                  <Text as="p" variant="bodyMd">my-demo-store.myshopify.com</Text>
                </BlockStack>
                <BlockStack gap="200">
                  <Text as="h3" variant="headingSm">Google Merchant Center</Text>
                  <Badge tone="attention">Not Connected</Badge>
                  <Button size="micro">Connect Account</Button>
                </BlockStack>
              </InlineGrid>
            </BlockStack>
          </Card>
        </Layout.Section>

        {/* Metrics Grid */}
        <Layout.Section>
          <InlineGrid columns={{ xs: 2, sm: 4 }} gap="400">
            <Card>
              <BlockStack gap="200">
                <Text as="p" variant="bodySm" tone="subdued">Total Products</Text>
                <Text as="p" variant="headingXl">1,204</Text>
              </BlockStack>
            </Card>
            <Card>
              <BlockStack gap="200">
                <Text as="p" variant="bodySm" tone="subdued">Synced</Text>
                <Text as="p" variant="headingXl">1,180</Text>
              </BlockStack>
            </Card>
            <Card>
              <BlockStack gap="200">
                <Text as="p" variant="bodySm" tone="subdued">Pending Approval</Text>
                <Text as="p" variant="headingXl">24</Text>
              </BlockStack>
            </Card>
            <Card>
              <BlockStack gap="200">
                <Text as="p" variant="bodySm" tone="subdued">Disapproved</Text>
                <Text as="p" variant="headingXl" tone="critical">0</Text>
              </BlockStack>
            </Card>
          </InlineGrid>
        </Layout.Section>

        {/* Sync Information */}
        <Layout.Section variant="oneHalf">
          <Card>
            <BlockStack gap="400">
              <Text as="h2" variant="headingMd">Sync Information</Text>
              <BlockStack gap="200">
                <InlineGrid columns="1fr auto">
                  <Text as="p">Last Sync Time</Text>
                  <Text as="p" fontWeight="bold">Today at 10:45 AM</Text>
                </InlineGrid>
                <Divider />
                <InlineGrid columns="1fr auto">
                  <Text as="p">Sync Status</Text>
                  <Badge tone="info">Idle</Badge>
                </InlineGrid>
              </BlockStack>
            </BlockStack>
          </Card>
        </Layout.Section>

        {/* Permissions Overview */}
        <Layout.Section variant="oneHalf">
          <Card>
            <BlockStack gap="400">
              <Text as="h2" variant="headingMd">App Permissions Overview</Text>
              <Text as="p" tone="subdued">This app needs access to the following data to function correctly:</Text>
              
              <BlockStack gap="300">
                <BlockStack gap="100">
                  <Text as="h3" variant="headingSm">View customer data</Text>
                  <Text as="p" tone="subdued">Sensitive data, device and activity data</Text>
                </BlockStack>
                <Divider />
                <BlockStack gap="100">
                  <Text as="h3" variant="headingSm">View staff and contributor data</Text>
                  <Text as="p" tone="subdued">Store owner</Text>
                </BlockStack>
                <Divider />
                <BlockStack gap="100">
                  <Text as="h3" variant="headingSm">View and edit store data</Text>
                  <Text as="p" tone="subdued">Customers, products, orders, discounts, marketing, store analytics, Shopify Payments, Online Store, Shopify admin</Text>
                </BlockStack>
              </BlockStack>
              
              <Text as="p" variant="bodySm" tone="subdued">Why do apps need data access? Check our privacy policy.</Text>
            </BlockStack>
          </Card>
        </Layout.Section>
      </Layout>
      <div style={{ paddingBottom: '2rem' }} />
    </Page>
  );
}
