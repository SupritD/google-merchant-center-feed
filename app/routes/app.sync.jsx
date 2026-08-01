import { Page, Layout, Card, Text, BlockStack, ProgressBar, Button, InlineStack } from "@shopify/polaris";

export default function SyncCenter() {
  return (
    <Page title="Sync Center">
      <Layout>
        <Layout.Section>
          <Card>
            <BlockStack gap="400">
              <InlineStack align="space-between">
                <Text as="h2" variant="headingMd">Active Sync Job</Text>
                <Button tone="critical">Cancel Sync</Button>
              </InlineStack>
              
              <BlockStack gap="200">
                <Text as="p">Syncing products to Google Merchant Center...</Text>
                <ProgressBar progress={45} />
                <Text as="p" tone="subdued">45% Complete (450 / 1000 products)</Text>
              </BlockStack>
            </BlockStack>
          </Card>
        </Layout.Section>
      </Layout>
    </Page>
  );
}
