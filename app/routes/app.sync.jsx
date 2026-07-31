import { Page, Layout, Card, Text } from "@shopify/polaris";

export default function SyncCenter() {
  return (
    <Page title="Sync Center">
      <Layout>
        <Layout.Section>
          <Card padding="400">
            <Text as="p">This is the Sync Center page (placeholder). Here we will show sync progress, queues, and last sync times.</Text>
          </Card>
        </Layout.Section>
      </Layout>
    </Page>
  );
}
