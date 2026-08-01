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
              <Text as="h2" variant="headingMd">Permissions & Policies</Text>
              <Text as="p" variant="bodyMd">The following access is required for full functionality:</Text>
              <List type="bullet">
                <List.Item>Shopify Products (Read)</List.Item>
                <List.Item>Shopify Inventory (Read)</List.Item>
                <List.Item>Google Merchant Center (Read/Write)</List.Item>
              </List>
            </BlockStack>
          </Card>
        </Layout.Section>
      </Layout>
      <div style={{ paddingBottom: '2rem' }} />
    </Page>
  );
}
