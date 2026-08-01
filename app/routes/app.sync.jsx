import { Page, Layout, Card, Text } from "@shopify/polaris";

export default function SyncCenter() {
  return (
    <Page title="Sync Center">
      <Layout>
        <Layout.Section>
          <Card>
            <Text as="p">
              This is the Sync Center page (placeholder). Here we will show real-time operational views.
            </Text>
          </Card>
        </Layout.Section>
      </Layout>
    </Page>
  );
}
